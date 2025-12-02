module trader::options {
    // ==================== IMPORTS ====================
    use std::signer;
    use std::error;
    use std::vector;

    use aptos_framework::object::{Self, Object, ExtendRef, TransferRef, DeleteRef};
    use aptos_framework::event;
    use aptos_framework::coin::{Self, Coin};
    use aptos_framework::aptos_coin::AptosCoin;
    use aptos_framework::timestamp;

    // Pyth imports
    use pyth::pyth;
    use pyth::price::{Self, Price};
    use pyth::price_identifier::{Self, PriceIdentifier};
    use pyth::i64::{Self, I64};

    // ==================== CONSTANTS & ERROR CODES ====================

    const NAME: vector<u8> = b"optionsConfigObject";

    const CALL_OPTION: u8 = 0;
    const PUT_OPTION: u8 = 1;

    const STATE_ACTIVE: u8 = 0;
    const STATE_EXERCISED: u8 = 1;
    const STATE_EXPIRED: u8 = 2;
    const STATE_SETTLED: u8 = 3;

    // Error codes
    const E_INVALID_OPTIONS_TYPE: u64 = 10;
    const E_INVALID_PREMIUM: u64 = 11;
    const E_INVALID_AMOUNT: u64 = 12;
    const E_INVALID_EXPIRY_DURATION: u64 = 13;
    const E_PREMIUM_NOT_ENOUGH: u64 = 14;
    const E_STATE_NOT_ACTIVE: u64 = 15;
    const E_UNAUTHORIZED: u64 = 16;
    const E_OPTION_EXPIRED: u64 = 17;
    const E_OPTION_NOT_EXERCISABLE: u64 = 18;
    const E_INVALID_COLLATERAL: u64 = 19;
    const E_ORACLE_NOT_INITIALIZED: u64 = 20;
    const E_INVALID_STRIKE_PRICE: u64 = 21;
    const E_PRICE_IS_NEGATIVE: u64 = 22;
    const E_STALE_PRICE: u64 = 23;
    const E_INSUFFICIENT_VAULT_BALANCE: u64 = 24;
    const E_OPTION_NOT_LISTED: u64 = 25;
    const E_OPTION_ALREADY_LISTED: u64 = 26;
    const E_NO_PREMIUM_TO_CLAIM: u64 = 27;
    const E_OPTION_NOT_EXPIRED: u64 = 28;

    // Constants
    const PRICE_PRECISION: u64 = 100000000; // 1e8
    const MAX_PRICE_AGE_SECONDS: u64 = 60; // Maximum age of price data (60 seconds)
    const MAX_EXPIRY_SECONDS: u64 = 30 * 24 * 3600; // 30 days max
    const MAX_OPTION_AMOUNT: u64 = 1000000000000; // 1 million APT max per option
    const PLATFORM_FEE_BPS: u64 = 100; // 1% fee in basis points

    // APT/USD Pyth Price Feed ID
    const APT_USD_PRICE_FEED_ID: vector<u8> = x"44a93dddd8effa54ea51076c4e851b6cbbfd938e82eb90197de38fe8876bb66e";

    // ==================== RESOURCES & OBJECTS ====================

    /// Global configuration for the options trading platform
    #[resource_group_member(group = aptos_framework::object::ObjectGroup)]
    struct OptionsConfig has key {
        admin: address,
        options_created: u64,
        options_addresses: vector<address>,
        min_expiry_sec: u64,
        max_expiry_sec: u64,
        platform_fee_bps: u64,
        platform_fee_vault: Coin<AptosCoin>,
        extendRef: ExtendRef
    }

    /// Individual option contract details
    #[resource_group_member(group = aptos_framework::object::ObjectGroup)]
    struct OptionsDetail has key {
        id: u64,
        creator: address,
        buyer: address,
        premium: u64,
        amount: u64,
        creation_timestamp: u64,
        expiry_timestamp: u64,
        options_type: u8,
        options_state: u8,
        strike_price: u64,
        is_listed: bool,
        buyer_premium_paid: bool,
        price_timestamp: u64,
        transferRef: TransferRef,
        deleteRef: DeleteRef
    }

    /// Separate vault for collateral (locked by seller)
    #[resource_group_member(group = aptos_framework::object::ObjectGroup)]
    struct OptionCollateralVault has key {
        collateral: Coin<AptosCoin>,
        seller_premium_collected: u64
    }

    // ==================== EVENT STRUCTS ====================

    #[event]
    struct CreateOptionEvent has store, drop {
        creator: address,
        premium: u64,
        amount: u64,
        expiry_timestamp: u64,
        options_type: u8,
        strike_price: u64,
        options_address: address
    }

    #[event]
    struct ListOptionEvent has store, drop {
        options_address: address,
        seller: address,
        premium: u64
    }

    #[event]
    struct BuyOptionEvent has store, drop {
        options_address: address,
        buyer: address,
        seller: address,
        premium_paid: u64
    }

    #[event]
    struct ExerciseOptionEvent has store, drop {
        options_address: address,
        caller: address,
        total_profit: u64,
        price_at_exercise: u64
    }

    #[event]
    struct SettleOptionEvent has store, drop {
        options_address: address,
        caller: address,
        settlement_type: u8
    }

    #[event]
    struct PremiumClaimedEvent has store, drop {
        options_address: address,
        seller: address,
        premium_amount: u64
    }

    #[event]
    struct PriceReadEvent has drop, store {
        price_feed_id: vector<u8>,
        price: u64,
        expo: u64,
        timestamp: u64
    }

    // ==================== INITIALIZATION ====================

    fun init_module(deployer: &signer) {
        let deployer_addr = signer::address_of(deployer);

        let constructor_ref = object::create_named_object(deployer, NAME);
        let extendRef = object::generate_extend_ref(&constructor_ref);
        let object_signer = object::generate_signer(&constructor_ref);

        move_to(
            &object_signer,
            OptionsConfig {
                extendRef: extendRef,
                admin: deployer_addr,
                options_created: 0,
                options_addresses: vector::empty<address>(),
                min_expiry_sec: 600,
                max_expiry_sec: MAX_EXPIRY_SECONDS,
                platform_fee_bps: PLATFORM_FEE_BPS,
                platform_fee_vault: coin::zero<AptosCoin>()
            }
        );
    }

    // ==================== PYTH ORACLE FUNCTIONS ====================

    /// Update Pyth price feeds (call this in a separate transaction before using fresh prices)
    public entry fun update_pyth_price(
        updater: &signer, pyth_price_update: vector<vector<u8>>
    ) {
        let update_fee = pyth::get_update_fee(&pyth_price_update);
        let fee_coins = coin::withdraw<AptosCoin>(updater, update_fee);
        pyth::update_price_feeds(pyth_price_update, fee_coins);
    }

    /// Read the current cached APT/USD price (no update needed)
    /// Returns (price in 1e8 format, timestamp)
    fun get_current_price(): (u64, u64) {
        let apt_usd_price_id: PriceIdentifier =
            price_identifier::from_byte_vec(APT_USD_PRICE_FEED_ID);
        let price_struct: Price = pyth::get_price(apt_usd_price_id);

        let price_value: I64 = price::get_price(&price_struct);
        let expo: I64 = price::get_expo(&price_struct);
        let timestamp: u64 = price::get_timestamp(&price_struct);

        assert!(
            !i64::get_is_negative(&price_value),
            error::invalid_state(E_PRICE_IS_NEGATIVE)
        );

        let price_magnitude = i64::get_magnitude_if_positive(&price_value);
        let expo_magnitude = i64::get_magnitude_if_negative(&expo);

        let price_1e8 =
            if (expo_magnitude == 8) {
                price_magnitude
            } else if (expo_magnitude < 8) {
                let scale_factor = pow10(8 - expo_magnitude);
                price_magnitude * scale_factor
            } else {
                let scale_factor = pow10(expo_magnitude - 8);
                price_magnitude / scale_factor
            };

        event::emit(
            PriceReadEvent {
                price_feed_id: APT_USD_PRICE_FEED_ID,
                price: price_1e8,
                expo: expo_magnitude,
                timestamp
            }
        );

        (price_1e8, timestamp)
    }

    /// View function to read current cached price
    #[view]
    public fun view_current_price(): (u64, u64) {
        get_current_price()
    }

    /// Helper function to calculate 10^n
    fun pow10(n: u64): u64 {
        let result = 1u64;
        let i = 0;
        while (i < n) {
            result = result * 10;
            i = i + 1;
        };
        result
    }

    // ==================== VALIDATION FUNCTIONS ====================

    /// Validate that price data is not stale
    fun validate_price_freshness(price_timestamp: u64) {
        let current_time = timestamp::now_seconds();
        assert!(
            current_time - price_timestamp <= MAX_PRICE_AGE_SECONDS,
            error::invalid_state(E_STALE_PRICE)
        );
    }

    /// Calculate platform fee
    fun calculate_platform_fee(amount: u64, fee_bps: u64): u64 {
        ((amount as u128) * (fee_bps as u128) / 10000u128 as u64)
    }

    // ==================== MAIN FUNCTIONS ====================

    /// Create a new option contract (now accepts VAA data for price update)
    public entry fun create_option(
        creator: &signer,
        pyth_price_update: vector<vector<u8>>, // Added VAA parameter
        options_type: u8,
        strike_price: u64,
        amount: u64,
        premium: u64,
        expiry_seconds: u64
    ) {
        let creator_addr = signer::address_of(creator);
        let current_time = timestamp::now_seconds();

        // Validate option type
        assert!(
            options_type == CALL_OPTION || options_type == PUT_OPTION,
            error::invalid_argument(E_INVALID_OPTIONS_TYPE)
        );

        // Validate parameters
        assert!(premium > 0, error::invalid_argument(E_INVALID_PREMIUM));
        assert!(amount > 0, error::invalid_argument(E_INVALID_AMOUNT));
        assert!(amount <= MAX_OPTION_AMOUNT, error::invalid_argument(E_INVALID_AMOUNT));
        assert!(strike_price > 0, error::invalid_argument(E_INVALID_STRIKE_PRICE));

        let config_obj_address = object::create_object_address(&@trader, NAME);
        let config_obj = object::address_to_object<OptionsConfig>(config_obj_address);
        let config =
            borrow_global_mut<OptionsConfig>(object::object_address(&config_obj));

        let expiry_timestamp = current_time + expiry_seconds;

        // Validate expiry duration
        assert!(
            expiry_seconds >= config.min_expiry_sec
                && expiry_seconds <= config.max_expiry_sec,
            error::invalid_argument(E_INVALID_EXPIRY_DURATION)
        );

        // Update oracle and read fresh price (like the NFT example)
        let update_fee = pyth::get_update_fee(&pyth_price_update);
        let fee_coins = coin::withdraw<AptosCoin>(creator, update_fee);
        pyth::update_price_feeds(pyth_price_update, fee_coins);

        // Now read the updated price
        let (current_apt_price, price_timestamp) = get_current_price();

        // Calculate required collateral correctly
        let required_collateral =
            if (options_type == CALL_OPTION) {
                // For CALL: lock the full amount of APT
                amount
            } else {
                // For PUT: lock enough APT to cover potential payout
                let strike_value_cents =
                    (strike_price as u128) * (amount as u128) / (PRICE_PRECISION as u128);
                let apt_price_in_cents = (current_apt_price as u128) / 1000000;
                let required =
                    (strike_value_cents * (PRICE_PRECISION as u128)) / apt_price_in_cents;
                (required as u64)
            };

        // Create object for this option
        let constructor_ref = object::create_object_from_account(creator);
        let transfer_ref = object::generate_transfer_ref(&constructor_ref);
        let delete_ref = object::generate_delete_ref(&constructor_ref);
        let object_signer = object::generate_signer(&constructor_ref);

        // Assign unique ID
        let options_id = config.options_created + 1;
        config.options_created = options_id;

        // Store option details
        move_to(
            &object_signer,
            OptionsDetail {
                id: options_id,
                amount,
                strike_price,
                premium,
                expiry_timestamp,
                options_type,
                creation_timestamp: current_time,
                deleteRef: delete_ref,
                transferRef: transfer_ref,
                options_state: STATE_ACTIVE,
                creator: creator_addr,
                buyer: creator_addr,
                is_listed: false,
                buyer_premium_paid: false,
                price_timestamp
            }
        );

        // Lock collateral in vault
        let collateral_funds = coin::withdraw<AptosCoin>(creator, required_collateral);
        move_to(
            &object_signer,
            OptionCollateralVault {
                collateral: collateral_funds,
                seller_premium_collected: 0
            }
        );

        // Register option address
        let options_addr = object::address_from_constructor_ref(&constructor_ref);
        vector::push_back(&mut config.options_addresses, options_addr);

        event::emit(
            CreateOptionEvent {
                amount,
                strike_price,
                premium,
                expiry_timestamp,
                options_type,
                creator: creator_addr,
                options_address: options_addr
            }
        );
    }

    /// List an option for sale
    public entry fun list_option(
        seller: &signer, option_obj: Object<OptionsDetail>
    ) {
        let seller_addr = signer::address_of(seller);
        let options_addr = object::object_address(&option_obj);
        let option = borrow_global_mut<OptionsDetail>(options_addr);

        assert!(
            option.creator == seller_addr && option.buyer == seller_addr,
            error::permission_denied(E_UNAUTHORIZED)
        );

        assert!(
            option.options_state == STATE_ACTIVE,
            error::invalid_argument(E_STATE_NOT_ACTIVE)
        );

        assert!(!option.is_listed, error::invalid_argument(E_OPTION_ALREADY_LISTED));

        option.is_listed = true;

        event::emit(
            ListOptionEvent {
                options_address: options_addr,
                seller: seller_addr,
                premium: option.premium
            }
        );
    }

    /// Buy a listed option contract
    public entry fun buy_option(
        buyer: &signer, options_obj: Object<OptionsDetail>, payment_amount: u64
    ) {
        let buyer_addr = signer::address_of(buyer);
        let options_addr = object::object_address(&options_obj);
        let option = borrow_global_mut<OptionsDetail>(options_addr);

        assert!(
            payment_amount == option.premium,
            error::invalid_argument(E_PREMIUM_NOT_ENOUGH)
        );

        assert!(
            option.options_state == STATE_ACTIVE,
            error::invalid_argument(E_STATE_NOT_ACTIVE)
        );

        assert!(option.is_listed, error::invalid_argument(E_OPTION_NOT_LISTED));

        let seller_addr = option.creator;

        // Withdraw premium from buyer
        let payment_fund = coin::withdraw<AptosCoin>(buyer, payment_amount);

        // Calculate platform fee
        let config_obj_address = object::create_object_address(&@trader, NAME);
        let config = borrow_global_mut<OptionsConfig>(config_obj_address);
        let platform_fee = calculate_platform_fee(
            payment_amount, config.platform_fee_bps
        );
        let seller_premium = payment_amount - platform_fee;

        // Add platform fee to vault
        coin::merge(&mut config.platform_fee_vault, payment_fund);

        // Update collateral vault with seller's premium
        let vault = borrow_global_mut<OptionCollateralVault>(options_addr);
        vault.seller_premium_collected = seller_premium;

        // Update option ownership
        option.buyer = buyer_addr;
        option.buyer_premium_paid = true;
        option.is_listed = false;

        // Transfer option to buyer
        let transfer_ref = &option.transferRef;
        let linear_transfer_ref = object::generate_linear_transfer_ref(transfer_ref);
        object::transfer_with_ref(linear_transfer_ref, buyer_addr);

        event::emit(
            BuyOptionEvent {
                options_address: options_addr,
                buyer: buyer_addr,
                seller: seller_addr,
                premium_paid: payment_amount
            }
        );
    }

    /// Exercise an option (requires price update in same transaction)
    public entry fun exercise_option(
        caller: &signer,
        pyth_price_update: vector<vector<u8>>,
        option_obj: Object<OptionsDetail>
    ) {
        let caller_addr = signer::address_of(caller);
        let option_addr = object::object_address(&option_obj);

        assert!(
            object::owner(option_obj) == caller_addr,
            error::permission_denied(E_UNAUTHORIZED)
        );

        let option = borrow_global_mut<OptionsDetail>(option_addr);

        assert!(
            option.options_state == STATE_ACTIVE,
            error::invalid_argument(E_STATE_NOT_ACTIVE)
        );

        assert!(
            option.expiry_timestamp >= timestamp::now_seconds(),
            error::invalid_argument(E_OPTION_EXPIRED)
        );

        // Update oracle and read fresh price
        let update_fee = pyth::get_update_fee(&pyth_price_update);
        let fee_coins = coin::withdraw<AptosCoin>(caller, update_fee);
        pyth::update_price_feeds(pyth_price_update, fee_coins);

        // Now read the updated price
        let (current_price, price_timestamp) = get_current_price();

        // Convert strike price from cents to same scale as current_price (1e8)
        let strike_price_1e8 = (option.strike_price as u128) * 1000000; // cents to 1e8

        // Calculate profit
        let is_in_money = false;
        let profit_per_unit_1e8: u128 = 0;

        if (option.options_type == CALL_OPTION) {
            // CALL is in the money if current_price > strike_price
            if ((current_price as u128) > strike_price_1e8) {
                is_in_money = true;
                profit_per_unit_1e8 = (current_price as u128) - strike_price_1e8;
            }
        } else {
            // PUT is in the money if strike_price > current_price
            if (strike_price_1e8 > (current_price as u128)) {
                is_in_money = true;
                profit_per_unit_1e8 = strike_price_1e8 - (current_price as u128);
            }
        };

        assert!(is_in_money, error::invalid_argument(E_OPTION_NOT_EXERCISABLE));

        // Calculate total profit in octas
        let total_profit =
            ((profit_per_unit_1e8 * (option.amount as u128)) / (PRICE_PRECISION as u128) as u64);

        let vault = borrow_global_mut<OptionCollateralVault>(option_addr);
        // Verify vault has sufficient balance
        let vault_balance = coin::value(&vault.collateral);
        assert!(
            vault_balance >= total_profit,
            error::invalid_state(E_INSUFFICIENT_VAULT_BALANCE)
        );

        // Pay out profit to exerciser (buyer)
        let profit_coins = coin::extract(&mut vault.collateral, total_profit);
        coin::deposit(caller_addr, profit_coins);

        option.options_state = STATE_EXERCISED;
        option.price_timestamp = price_timestamp;

        event::emit(
            ExerciseOptionEvent {
                caller: caller_addr,
                options_address: option_addr,
                price_at_exercise: current_price,
                total_profit: total_profit
            }
        );
    }

    /// Settle an expired option and return remaining funds
    public entry fun settle_expired_option(
        caller: &signer, option_obj: Object<OptionsDetail>
    ) {
        let caller_addr = signer::address_of(caller);
        let option_addr = object::object_address(&option_obj);
        let option = borrow_global_mut<OptionsDetail>(option_addr);

        assert!(
            option.expiry_timestamp < timestamp::now_seconds(),
            error::invalid_argument(E_OPTION_NOT_EXPIRED)
        );

        assert!(
            option.options_state == STATE_ACTIVE,
            error::invalid_argument(E_STATE_NOT_ACTIVE)
        );

        assert!(
            option.creator == caller_addr,
            error::permission_denied(E_UNAUTHORIZED)
        );

        option.options_state = STATE_SETTLED;

        // Return remaining collateral + premium to seller
        let vault = borrow_global_mut<OptionCollateralVault>(option_addr);
        let all_funds = coin::extract_all(&mut vault.collateral);
        coin::deposit(caller_addr, all_funds);

        event::emit(
            SettleOptionEvent {
                options_address: option_addr,
                caller: caller_addr,
                settlement_type: 0
            }
        );
    }

    /// Seller claims their earned premium after option is exercised
    public entry fun claim_seller_premium(
        seller: &signer, option_obj: Object<OptionsDetail>
    ) {
        let seller_addr = signer::address_of(seller);
        let option_addr = object::object_address(&option_obj);
        let option = borrow_global<OptionsDetail>(option_addr);

        assert!(
            option.creator == seller_addr,
            error::permission_denied(E_UNAUTHORIZED)
        );

        assert!(
            option.options_state == STATE_EXERCISED,
            error::invalid_argument(E_STATE_NOT_ACTIVE)
        );

        let vault = borrow_global_mut<OptionCollateralVault>(option_addr);

        let premium_amount = vault.seller_premium_collected;
        assert!(
            premium_amount > 0,
            error::invalid_argument(E_NO_PREMIUM_TO_CLAIM)
        );

        // Extract and deposit premium
        let premium_coins = coin::extract(&mut vault.collateral, premium_amount);
        coin::deposit(seller_addr, premium_coins);

        vault.seller_premium_collected = 0;

        event::emit(
            PremiumClaimedEvent {
                options_address: option_addr,
                seller: seller_addr,
                premium_amount
            }
        );
    }

    /// Emergency withdrawal function for admin
    public entry fun emergency_withdraw(admin: &signer, amount: u64) {
        let admin_addr = signer::address_of(admin);
        let config_obj_address = object::create_object_address(&@trader, NAME);
        let config = borrow_global_mut<OptionsConfig>(config_obj_address);

        assert!(
            config.admin == admin_addr,
            error::permission_denied(E_UNAUTHORIZED)
        );

        let withdraw_coins = coin::extract(&mut config.platform_fee_vault, amount);
        coin::deposit(admin_addr, withdraw_coins);
    }

    // ==================== VIEW FUNCTIONS ====================

    #[view]
    public fun get_option_details(
        option_addr: address
    ): (u64, address, address, u64, u64, u64, u64, u8, u8, u64, bool, bool) {
        let option = borrow_global<OptionsDetail>(option_addr);
        (
            option.id,
            option.creator,
            option.buyer,
            option.premium,
            option.amount,
            option.creation_timestamp,
            option.expiry_timestamp,
            option.options_type,
            option.options_state,
            option.strike_price,
            option.is_listed,
            option.buyer_premium_paid
        )
    }

    #[view]
    public fun get_vault_status(option_addr: address): (u64, u64) {
        let vault = borrow_global<OptionCollateralVault>(option_addr);
        (coin::value(&vault.collateral), vault.seller_premium_collected)
    }

    #[view]
    public fun get_all_options(): vector<address> {
        let config_obj_address = object::create_object_address(&@trader, NAME);
        let config = borrow_global<OptionsConfig>(config_obj_address);
        config.options_addresses
    }

    #[view]
    public fun get_options_count(): u64 {
        let config_obj_address = object::create_object_address(&@trader, NAME);
        let config = borrow_global<OptionsConfig>(config_obj_address);
        config.options_created
    }

    #[view]
    public fun get_platform_fee_vault_balance(): u64 {
        let config_obj_address = object::create_object_address(&@trader, NAME);
        let config = borrow_global<OptionsConfig>(config_obj_address);
        coin::value(&config.platform_fee_vault)
    }

    /// Check if Pyth price is fresh enough to use
    #[view]
    public fun is_price_fresh(): bool {
        let (_, price_timestamp) = get_current_price();
        let current_time = timestamp::now_seconds();
        current_time - price_timestamp <= MAX_PRICE_AGE_SECONDS
    }

    /// Get price age in seconds
    #[view]
    public fun get_price_age(): u64 {
        let (_, price_timestamp) = get_current_price();
        let current_time = timestamp::now_seconds();
        current_time - price_timestamp
    }

    /// Calculate required collateral for an option (for testing)
    #[view]
    public fun calculate_required_collateral(
        options_type: u8, strike_price: u64, amount: u64
    ): u64 {
        let (current_apt_price, price_timestamp) = get_current_price();
        validate_price_freshness(price_timestamp);

        if (options_type == CALL_OPTION) { amount }
        else {
            // For PUT options
            let strike_value_in_cents =
                (strike_price as u128) * (amount as u128) / (PRICE_PRECISION as u128);
            let apt_price_in_cents = (current_apt_price as u128) / 1000000;
            let required =
                (strike_value_in_cents * (PRICE_PRECISION as u128)) / apt_price_in_cents;
            (required as u64)
        }
    }

    // ==================== TESTS ====================

    #[test(deployer = @trader)]
    fun test_init(deployer: &signer) {
        init_module(deployer);
    }
}
