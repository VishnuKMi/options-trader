// =========================
// MOVE CONTRACT VIEW TYPES
// =========================

import type { OPTION_STATE, OPTION_TYPE } from "./utils/aptos/config";

// Raw data from Move view functions (strings that represent u64/u128)
// This matches exactly what your Move contract returns
export interface MoveOptionDetails {
	id: string; // u64 -> string
	creator: string;
	buyer: string;
	premium: string; // u64 octas
	amount: string; // u64 octas
	creationTimestamp: string; // u64 seconds
	expiryTimestamp: string; // u64 seconds
	optionsType: number; // u8
	optionsState: number; // u8
	strikePrice: string; // u64 (cents for USD)
	isListed: boolean;
	buyerPremiumPaid: boolean;
	priceTimestamp: string; // u64 seconds
}

// Raw vault data from Move
export interface MoveVaultStatus {
	collateral: string; // u64 octas
	sellerPremiumCollected: string; // u64 octas
}

// =========================
// UI-FRIENDLY TYPES
// =========================

// Converted data for UI display
export interface OptionDetails {
	id: number;
	creator: string;
	buyer: string;
	premium: number; // APT (human readable)
	amount: number; // APT (human readable)
	creationTimestamp: number; // unix seconds
	expiryTimestamp: number; // unix seconds
	optionsType: OPTION_TYPE;
	optionsState: OPTION_STATE;
	strikePrice: number; // USD (human readable, e.g., 10.50)
	isListed: boolean;
	buyerPremiumPaid: boolean;
	priceTimestamp: number; // unix seconds
}

// Complete option with address and vault data
export interface OptionWithMetadata {
	address: string;
	details: OptionDetails;
	vault: {
		collateral: number; // APT (human readable)
		sellerPremiumCollected: number; // APT (human readable)
	};
}

// =========================
// FORM / UI INPUT TYPES
// =========================

// Form input types (what users type)
export interface CreateOptionFormValues {
	optionType: OPTION_TYPE;
	strikePrice: number; // USD (e.g., 10.50)
	amount: number; // APT (e.g., 1.5)
	premium: number; // APT (e.g., 0.05)
	expiryTime: number; // seconds from now (e.g., 3600 for 1 hour)
}

// =========================
// TRANSACTION PAYLOAD TYPES
// =========================

// What gets sent to the Move contract (converted from form)
export interface CreateOptionPayload {
	optionsType: number; // 0 or 1
	strikePrice: string; // u64 as string (cents, e.g., "1050" for $10.50)
	amount: string; // u64 as string (octas, e.g., "150000000" for 1.5 APT)
	premium: string; // u64 as string (octas, e.g., "5000000" for 0.05 APT)
	expiryTimestamp: string; // u64 as string (unix seconds)
}

// Other payload types remain the same
export interface BuyOptionPayload {
	optionAddress: `0x${string}`;
	paymentAmount: string; // u64 octas as string
}

export interface ExerciseOptionPayload {
	optionAddress: `0x${string}`;
	pythPriceUpdate: number[][]; // VAA data for price update
}

export interface SettleOptionPayload {
	optionAddress: `0x${string}`;
}

// =========================
// QUERY / HOOK TYPES
// =========================

// For TanStack Query
export interface UserPositions {
	ownedOptions: OptionWithMetadata[];
	createdOptions: OptionWithMetadata[];
	loading: boolean;
	totalOptions: number;
	userPositionsCount: number;
}

// For price data
export interface PythPriceData {
	price: number; // USD price (human readable)
	confidence: number; // confidence interval
	expo: number; // exponent
	timestamp: number; // unix seconds
	feedId: string;
}

// =========================
// UTILITY TYPES
// =========================

// Transaction result
export interface TransactionResult {
	success: boolean;
	hash?: string;
	error?: string;
}

// Filter options
export interface FilterOptions {
	optionType: "all" | "call" | "put";
	state: "all" | "active" | "exercised" | "expired" | "settled";
	moneyness: "all" | "itm" | "otm";
	expiryRange: "all" | "1hour" | "1day" | "1week";
}

// Price formatting
export interface PriceFormat {
	usd: string; // $10.50
	apt: string; // 1.25 APT
	octas: string; // 125000000 octas
}
