require("dotenv").config();
const {
	Account,
	Aptos,
	AptosConfig,
	Network,
	Ed25519PrivateKey,
	PrivateKey,
} = require("@aptos-labs/ts-sdk");
const { AptosPriceServiceConnection } = require("@pythnetwork/pyth-aptos-js");

// Configuration
const HERMES_ENDPOINT = "https://hermes-beta.pyth.network";
const APT_USD_PRICE_FEED_ID =
	"0x44a93dddd8effa54ea51076c4e851b6cbbfd938e82eb90197de38fe8876bb66e";

const NEXT_MODULE_PUBLISHER_ACCOUNT_PRIVATE_KEY =
	"0x0bcb4ddac594513daa8e7bf66534f7c4f17e863489fbcaaa82859092ed41b698";
const NEXT_PUBLIC_MODULE_ADDRESS =
	"0x42e0695ee7f70fd9d23f731fe33a02848627f2a390972577d2fc04c4b88fff01";

// Helper function to get fresh Pyth price data
async function getFreshPythPriceUpdate(pythConnection, priceIds) {
	try {
		const priceUpdateData =
			await pythConnection.getPriceFeedsUpdateData(priceIds);

		if (!priceUpdateData || priceUpdateData.length === 0) {
			throw new Error("Failed to fetch price update data");
		}

		return priceUpdateData;
	} catch (error) {
		console.error("Error fetching Pyth price data:", error);
		throw error;
	}
}

// Helper function to display current price
async function displayCurrentPrice(pythConnection, priceIds) {
	try {
		const priceFeeds = await pythConnection.getLatestPriceFeeds(priceIds);
		const currentPrice = priceFeeds[0].getPriceNoOlderThan(60);
		const displayPrice =
			Math.abs(Number(currentPrice.price)) * 10 ** currentPrice.expo;
		console.log(`   Current APT/USD Price: $${displayPrice.toFixed(4)}`);
		return displayPrice;
	} catch (error) {
		console.log("   (Unable to display current price)");
		return null;
	}
}

function getStateName(state) {
	const states = ["ACTIVE", "EXERCISED", "EXPIRED", "SETTLED"];
	return states[state] || `UNKNOWN(${state})`;
}

async function createOption() {
	let pythConnection;

	try {
		console.log("🚀 Starting create_option test...\n");

		// Setup Aptos client for TESTNET
		const network = Network.TESTNET;
		const config = new AptosConfig({ network });
		const aptos = new Aptos(config);

		console.log(`🌐 Network: ${network}\n`);

		// Load account
		const rawPrivateKey = NEXT_MODULE_PUBLISHER_ACCOUNT_PRIVATE_KEY;
		const formattedKey = PrivateKey.formatPrivateKey(rawPrivateKey, "ed25519");
		const privateKey = new Ed25519PrivateKey(formattedKey);
		const account = Account.fromPrivateKey({ privateKey });

		console.log("📍 Account Address:", account.accountAddress.toString());
		console.log("📦 Module Address:", NEXT_PUBLIC_MODULE_ADDRESS, "\n");

		// Check account balance
		const balance = await aptos.getAccountAPTAmount({
			accountAddress: account.accountAddress,
		});
		console.log(
			`💰 Account Balance: ${balance} octas (${balance / 100000000} APT)`,
		);

		// Check if balance is sufficient
		const requiredBalance = 120000000; // ~1.2 APT
		if (balance < requiredBalance) {
			console.log(`\n⚠️  WARNING: Insufficient balance!`);
			console.log(`   Required: ~${requiredBalance / 100000000} APT`);
			console.log(`   Current: ${balance / 100000000} APT`);
			console.log(
				`\n💡 Get testnet APT from: https://aptos.dev/en/network/faucet  `,
			);
			console.log(
				`   Or run: aptos account fund-with-faucet --account ${account.accountAddress.toString()}\n`,
			);
			process.exit(1);
		}
		console.log();

		// Connect to Pyth Price Service
		console.log("🔮 Connecting to Pyth Price Service...");
		pythConnection = new AptosPriceServiceConnection(HERMES_ENDPOINT);
		const priceIds = [APT_USD_PRICE_FEED_ID];

		// Option parameters
		const OPTIONS_TYPE_CALL = 0;

		const optionParams = {
			options_type: OPTIONS_TYPE_CALL,
			strike_price: 1200, // $12.00 in cents
			amount: 100000000, // 1 APT
			premium: 5000000, // 0.05 APT
			expiry_seconds: 86400, // 24 hours
		};

		console.log("📋 Option Parameters:");
		console.log(`   Type: ${optionParams.options_type === 0 ? "CALL" : "PUT"}`);
		console.log(
			`   Strike Price: $${(optionParams.strike_price / 100).toFixed(2)}`,
		);
		console.log(`   Amount: ${optionParams.amount / 100000000} APT`);
		console.log(`   Premium: ${optionParams.premium / 100000000} APT`);
		console.log(`   Expiry: ${optionParams.expiry_seconds / 3600} hours\n`);

		// Get fresh price update data (VAA)
		console.log("🔄 Getting fresh Pyth price update data...");
		const priceUpdateData = await getFreshPythPriceUpdate(
			pythConnection,
			priceIds,
		);

		console.log("🔨 Building create_option transaction...");
		const createTxn = await aptos.transaction.build.simple({
			sender: account.accountAddress,
			data: {
				function: `${NEXT_PUBLIC_MODULE_ADDRESS}::options::create_option`,
				functionArguments: [
					priceUpdateData, // Pass VAA data as first argument
					optionParams.options_type,
					optionParams.strike_price,
					optionParams.amount,
					optionParams.premium,
					optionParams.expiry_seconds,
				],
			},
		});

		console.log("✍️  Signing and submitting option creation...");
		const committedCreateTxn = await aptos.signAndSubmitTransaction({
			signer: account,
			transaction: createTxn,
		});

		console.log("⏳ Waiting for option creation confirmation...");
		const createResult = await aptos.waitForTransaction({
			transactionHash: committedCreateTxn.hash,
		});

		if (!createResult.success) {
			throw new Error(`Option creation failed: ${createResult.vm_status}`);
		}

		console.log("\n✅ Transaction Successful!");
		console.log(`   Hash: ${committedCreateTxn.hash}`);
		console.log(
			`   Explorer: https://explorer.aptoslabs.com/txn/${committedCreateTxn.hash}?network=testnet\n`,
		);

		// Get created option details
		console.log("🔍 Fetching option details...");
		const optionsCount = await aptos.view({
			payload: {
				function: `${NEXT_PUBLIC_MODULE_ADDRESS}::options::get_options_count`,
				functionArguments: [],
			},
		});
		console.log(`   Total Options Created: ${optionsCount[0]}`);

		const allOptions = await aptos.view({
			payload: {
				function: `${NEXT_PUBLIC_MODULE_ADDRESS}::options::get_all_options`,
				functionArguments: [],
			},
		});
		console.log(`   All Option Addresses:`, allOptions[0]);

		if (allOptions[0] && allOptions[0].length > 0) {
			const latestOptionAddr = allOptions[0][allOptions[0].length - 1];
			console.log(`\n📄 Latest Option Address: ${latestOptionAddr}`);

			const optionDetails = await aptos.view({
				payload: {
					function: `${NEXT_PUBLIC_MODULE_ADDRESS}::options::get_option_details`,
					functionArguments: [latestOptionAddr],
				},
			});

			console.log("\n📊 Option Details:");
			console.log(`   ID: ${optionDetails[0]}`);
			console.log(`   Creator: ${optionDetails[1]}`);
			console.log(`   Buyer: ${optionDetails[2]}`);
			console.log(`   Premium: ${optionDetails[3] / 100000000} APT`);
			console.log(`   Amount: ${optionDetails[4] / 100000000} APT`);
			console.log(
				`   Creation Time: ${new Date(optionDetails[5] * 1000).toLocaleString()}`,
			);
			console.log(
				`   Expiry Time: ${new Date(optionDetails[6] * 1000).toLocaleString()}`,
			);
			console.log(`   Type: ${optionDetails[7] === 0 ? "CALL" : "PUT"}`);
			console.log(`   State: ${getStateName(optionDetails[8])}`);
			console.log(`   Strike Price: $${optionDetails[9] / 100}`);
			console.log(`   Is Listed: ${optionDetails[10]}`);
			console.log(`   Premium Paid: ${optionDetails[11]}`);

			const vaultStatus = await aptos.view({
				payload: {
					function: `${NEXT_PUBLIC_MODULE_ADDRESS}::options::get_vault_status`,
					functionArguments: [latestOptionAddr],
				},
			});

			console.log(`\n💼 Vault Status:`);
			console.log(`   Collateral: ${vaultStatus[0] / 100000000} APT`);
			console.log(
				`   Seller Premium Collected: ${vaultStatus[1] / 100000000} APT`,
			);
		}

		console.log("\n🎉 Test completed successfully!");
		console.log("\n💡 Tips:");
		console.log("   - The option was created using fresh Pyth price data");
		console.log(
			"   - To exercise the option, you'll need to pass fresh VAA data again",
		);
		console.log(
			"   - Price updates happen on-chain during transaction execution",
		);

		if (pythConnection) {
			pythConnection.closeWebSocket();
		}
	} catch (error) {
		console.error("\n❌ Error:", error.message);

		// Check for specific error codes
		if (error.message && error.message.includes("0x6507")) {
			console.error("\n⚠️  This is a duplicate price update error.");
			console.error("   The price data has already been processed by Pyth.");
			console.error(
				"\n💡 Solution: Wait a few seconds and try again with fresh VAA data.",
			);
		} else if (error.message && error.message.includes("0x17")) {
			console.error("\n⚠️  This is a stale price error (E_STALE_PRICE).");
			console.error("   The cached price is older than 60 seconds.");
			console.error("\n💡 Solution: Make sure to pass fresh VAA data.");
		}

		if (error.transaction) {
			console.error(
				"\nTransaction details:",
				JSON.stringify(error.transaction, null, 2),
			);
		}

		if (pythConnection) {
			try {
				pythConnection.closeWebSocket();
			} catch (e) {
				// Ignore close errors
			}
		}

		process.exit(1);
	}
}

// Run the function
createOption();
