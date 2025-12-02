require("dotenv").config();
const {
	Account,
	Aptos,
	AptosConfig,
	Network,
	Ed25519PrivateKey,
	PrivateKey,
} = require("@aptos-labs/ts-sdk");

const NEXT_MODULE_PUBLISHER_ACCOUNT_PRIVATE_KEY =
	"0x0bcb4ddac594513daa8e7bf66534f7c4f17e863489fbcaaa82859092ed41b698";

async function checkBalance() {
	try {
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

		const address = account.accountAddress.toString();
		console.log("📍 Account Address:", address);

		// Method 1: Get resources
		console.log("\n🔍 Method 1: Getting account resources...");
		const resources = await aptos.getAccountResources({
			accountAddress: account.accountAddress,
		});

		console.log(`Found ${resources.length} resources`);
		const aptResource = resources.find(
			(r) => r.type === "0x1::coin::CoinStore<0x1::aptos_coin::AptosCoin>",
		);

		if (aptResource) {
			console.log("✅ Found APT CoinStore");
			console.log("Balance:", aptResource.data.coin.value, "octas");
			console.log("Balance:", aptResource.data.coin.value / 100000000, "APT");
		} else {
			console.log("❌ No APT CoinStore found");
		}

		// Method 2: Get account APT amount directly
		console.log("\n🔍 Method 2: Getting account APT amount...");
		const balance = await aptos.getAccountAPTAmount({
			accountAddress: account.accountAddress,
		});
		console.log("Balance:", balance, "octas");
		console.log("Balance:", balance / 100000000, "APT");

		// Method 3: Get account info
		console.log("\n🔍 Method 3: Getting account info...");
		const accountInfo = await aptos.getAccountInfo({
			accountAddress: account.accountAddress,
		});
		console.log("Sequence Number:", accountInfo.sequence_number);
		console.log("Authentication Key:", accountInfo.authentication_key);
	} catch (error) {
		console.error("\n❌ Error:", error.message);
		console.error("Stack:", error.stack);
	}
}

checkBalance();
