import type { CreateOptionFormValues, MoveOptionDetails, MoveVaultStatus, OptionDetails } from "@/types";
import { OCTAS_PER_APT } from './aptos/config';

// Convert Move string data to UI-friendly numbers
export function convertMoveOptionToUI(moveData: MoveOptionDetails): OptionDetails {
  return {
    id: Number(moveData.id),
    creator: moveData.creator,
    buyer: moveData.buyer,
    premium: Number(moveData.premium) / OCTAS_PER_APT, // octas -> APT
    amount: Number(moveData.amount) / OCTAS_PER_APT, // octas -> APT
    creationTimestamp: Number(moveData.creationTimestamp),
    expiryTimestamp: Number(moveData.expiryTimestamp),
    optionsType: moveData.optionsType,
    optionsState: moveData.optionsState,
    strikePrice: Number(moveData.strikePrice) / 100, // cents -> USD
    isListed: moveData.isListed,
    buyerPremiumPaid: moveData.buyerPremiumPaid,
    priceTimestamp: Number(moveData.priceTimestamp),
  };
}

export function convertMoveVaultToUI(moveVault: MoveVaultStatus) {
  return {
    collateral: Number(moveVault.collateral) / OCTAS_PER_APT, // octas -> APT
    sellerPremiumCollected: Number(moveVault.sellerPremiumCollected) / OCTAS_PER_APT, // octas -> APT
  };
}

// Convert form values to Move contract format
export function convertFormToPayload(formValues: CreateOptionFormValues) {
  return {
    strikePrice: Math.floor(formValues.strikePrice * 100).toString(), // USD to cents
    amount: Math.floor(formValues.amount * OCTAS_PER_APT).toString(), // APT to octas
    premium: Math.floor(formValues.premium * OCTAS_PER_APT).toString(), // APT to octas
    expiryTimestamp: Math.floor(Date.now() / 1000 + formValues.expiryTime).toString(), // now + duration
    optionsType: formValues.optionType,
  };
}

// // Format numbers for display
// export function formatUsd(amount: number): string {
//   return `$${amount.toFixed(2)}`;
// }

// export function formatApt(amount: number): string {
//   return `${amount.toFixed(4)} APT`;
// }

// export function formatOptionState(state: number): string {
//   const states = ["Active", "Exercised", "Expired", "Settled"];
//   return states[state] || "Unknown";
// }

// export function formatOptionType(type: number): string {
//   return type === 0 ? "CALL" : "PUT";
// }
