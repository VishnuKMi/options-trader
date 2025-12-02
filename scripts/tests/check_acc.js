require("dotenv").config();
const {
	Account,
	Ed25519PrivateKey,
	PrivateKey,
} = require("@aptos-labs/ts-sdk");

const NEXT_MODULE_PUBLISHER_ACCOUNT_PRIVATE_KEY =
	"0x0bcb4ddac594513daa8e7bf66534f7c4f17e863489fbcaaa82859092ed41b698";

console.log("🔍 Checking Account Details...\n");

// Format and load private key
const rawPrivateKey = NEXT_MODULE_PUBLISHER_ACCOUNT_PRIVATE_KEY;
const formattedKey = PrivateKey.formatPrivateKey(rawPrivateKey, "ed25519");
const privateKey = new Ed25519PrivateKey(formattedKey);
const account = Account.fromPrivateKey({ privateKey });

console.log("Private Key (formatted):", formattedKey);
console.log("Public Key:", account.publicKey.toString());
console.log("Account Address:", account.accountAddress.toString());
console.log("\n⚠️  This is the address that needs APT funding!");
console.log("\nCompare this with your wallet address that has 4.9 APT.");
console.log("If they're different, you need to either:");
console.log("  1. Use the correct private key from your funded wallet");
console.log("  2. Send APT from your funded wallet to this address");
console.log("  3. Fund this address from the faucet\n");
