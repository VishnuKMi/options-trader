// Aptos configuration constants
export const APTOS_CONFIG = {
	network: "testnet" as const,
	nodeUrl: "https://fullnode.testnet.aptoslabs.com/v1",
	// Replace with your deployed module address
	moduleAddress: "0x28352d8187f04f6c64bb6027b3be094107908ff9928c5a24e9b180fabbf29dc9", // TODO: Update with actual deployed address
	moduleName: "options_trader",
} as const;

// Constants from Move contract
export const PRICE_PRECISION = 100000000; // 1e8
export const OCTAS_PER_APT = 100000000; // 1e8
export const MAX_PRICE_AGE_SECONDS = 60; // 60 seconds

export enum OPTION_TYPE {
	CALL = 0,
	PUT = 1,
}

export enum OPTION_STATE {
	ACTIVE = 0,
	EXERCISED = 1,
	EXPIRED = 2,
	SETTLED = 3,
}

// Expiry time options (in seconds)
export const EXPIRY_OPTIONS = [
	{ label: "10 minutes", value: 600 },
	{ label: "30 minutes", value: 1800 },
	{ label: "1 hour", value: 3600 },
	{ label: "6 hours", value: 21600 },
	{ label: "1 day", value: 86400 },
] as const;

// Error messages mapping
export const ERROR_MESSAGES: Record<string, string> = {
	E_INVALID_PREMIUM: "Premium must be greater than 0",
	E_PREMIUM_NOT_ENOUGH: "Payment doesn't match premium amount",
	E_OPTION_EXPIRED: "This option has already expired",
	E_OPTION_NOT_EXERCISABLE: "Option is not in-the-money",
	E_UNAUTHORIZED: "You don't have permission for this action",
	E_NOT_OWNER: "You are not the owner of this option",
	E_ALREADY_EXERCISED: "This option has already been exercised",
	E_NOT_EXPIRED: "Option has not expired yet",
};
