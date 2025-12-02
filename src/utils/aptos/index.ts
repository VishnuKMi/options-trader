import { AccountAddress } from '@aptos-labs/ts-sdk';
import { PRICE_PRECISION } from "./config";

// Convert octas to APT
export function octasToApt(octas: number): number {
	return octas / PRICE_PRECISION;
}

// Convert APT to octas
export function aptToOctas(apt: number): number {
	return Math.floor(apt * PRICE_PRECISION);
}

// Format APT amount with proper decimals
export function formatApt(amount: number, decimals = 4): string {
	return amount.toFixed(decimals);
}

// Format USD price
export function formatUsd(price: number): string {
	return new Intl.NumberFormat("en-US", {
		style: "currency",
		currency: "USD",
		minimumFractionDigits: 3,
		maximumFractionDigits: 3,
	}).format(price);
}

// Format timestamp to human readable
export function formatTimestamp(timestamp: number): string {
	return new Date(timestamp * 1000).toLocaleString("en-US", {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

// Calculate time remaining
export function getTimeRemaining(expiryTime: number): string {
	const now = Math.floor(Date.now() / 1000);
	const remaining = expiryTime - now;

	if (remaining <= 0) return "Expired";

	const hours = Math.floor(remaining / 3600);
	const minutes = Math.floor((remaining % 3600) / 60);
	const seconds = remaining % 60;

	if (hours > 0) return `${hours}h ${minutes}m`;
	if (minutes > 0) return `${minutes}m ${seconds}s`;
	return `${seconds}s`;
}

// Check if option is in the money
export function isInTheMoney(
	optionType: number,
	strikePrice: number,
	currentPrice: number,
): boolean {
	if (optionType === 0) {
		// CALL: ITM when current > strike
		return currentPrice > strikePrice;
	} else {
		// PUT: ITM when current < strike
		return currentPrice < strikePrice;
	}
}

// Calculate profit for exercising an option
export function calculateProfit(
	optionType: number,
	strikePrice: number,
	currentPrice: number,
	amount: number,
	premium: number,
): number {
	if (!isInTheMoney(optionType, strikePrice, currentPrice)) {
		return -premium;
	}

	const priceDiff = Math.abs(currentPrice - strikePrice);
	const grossProfit = priceDiff * amount;
	return grossProfit - premium;
}

// Calculate required collateral for creating an option
export function calculateCollateral(
	optionType: number,
	strikePrice: number,
	amount: number,
): number {
	if (optionType === 0) {
		// CALL: Collateral = amount of APT
		return amount;
	} else {
		// PUT: Collateral = strike_price * amount (in USD value of APT)
		return strikePrice * amount;
	}
}

// Shorten wallet address
export function shortenAddress(address: string): string {
	if (!address) return "";
	return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Get option type label
export function getOptionTypeLabel(optionType: number): string {
	return optionType === 0 ? "CALL" : "PUT";
}

// Get option state label
export function getOptionStateLabel(state: number): string {
	switch (state) {
		case 0:
			return "Active";
		case 1:
			return "Exercised";
		case 3:
			return "Expired";
		default:
			return "Unknown";
	}
}

// Check if option is expired
export function isExpired(expiryTime: number): boolean {
	const now = Math.floor(Date.now() / 1000);
	return now >= expiryTime;
}

// Validate create option inputs
export function validateCreateOption(
	strikePrice: number,
	amount: number,
	premium: number,
	expiryTime: number,
): string | null {
	if (strikePrice <= 0) return "Strike price must be greater than 0";
	if (amount <= 0) return "Amount must be greater than 0";
	if (premium <= 0) return "Premium must be greater than 0";
	if (expiryTime <= 0) return "Expiry time must be selected";
	return null;
}

export function normalizeAddress(address: string): `0x${string}` {
	return AccountAddress.from(address).toString() as `0x${string}`;
}
