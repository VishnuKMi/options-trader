"use client";

import { AccountAddress } from "@aptos-labs/ts-sdk";
import type {
  MoveOptionDetails,
  MoveVaultStatus,
  OptionWithMetadata,
} from "@/types";
import { aptosClient } from "@/utils/aptos/aptosClient";
import { OCTAS_PER_APT, PRICE_PRECISION } from "@/utils/aptos/config";
import { OPTIONS_ABI } from "@/utils/options_abi";

// Helper for view calls using ABI
async function viewCall(functionName: string, args: any[] = []) {
  const result = await aptosClient.view({
    payload: {
      function: `${OPTIONS_ABI.address}::${OPTIONS_ABI.name}::${functionName}`,
      functionArguments: args,
      typeArguments: [],
    },
  });

  return result;
}

// ========== VIEW FUNCTIONS ==========

export async function getCurrentPrice(): Promise<number> {
  const result = await viewCall("view_current_price");

  return Number(result[0]) / PRICE_PRECISION;
}

export async function getAllOptions(): Promise<string[]> {
  const result = await viewCall("get_all_options");

  return result[0] as string[];
}

export async function getOptionDetails(
  optionAddress: string,
): Promise<OptionWithMetadata> {
  const normalized = AccountAddress.from(optionAddress).toString();

  // Get option details
  const detailsResult = await viewCall("get_option_details", [normalized]);

  // Get vault status
  const vaultResult = await viewCall("get_vault_status", [normalized]);

  // Parse Move struct values
  const [
    id,
    creator,
    buyer,
    premium,
    amount,
    creationTimestamp,
    expiryTimestamp,
    optionsType,
    optionsState,
    strikePrice,
    isListed,
    buyerPremiumPaid,
  ] = detailsResult;

  const [collateral, sellerPremiumCollected] = vaultResult;

  return {
    address: normalized as `0x${string}`,
    details: {
      id: Number(id),
      creator: creator as `0x${string}`,
      buyer: buyer as `0x${string}`,
      premium: Number(premium) / OCTAS_PER_APT,
      amount: Number(amount) / OCTAS_PER_APT,
      creationTimestamp: Number(creationTimestamp),
      expiryTimestamp: Number(expiryTimestamp),
      optionsType: Number(optionsType),
      optionsState: Number(optionsState),
      strikePrice: Number(strikePrice) / 100, // cents → USD
      isListed: Boolean(isListed),
      buyerPremiumPaid: Boolean(buyerPremiumPaid),
      priceTimestamp: Number(creationTimestamp),
    },
    vault: {
      collateral: Number(collateral) / OCTAS_PER_APT,
      sellerPremiumCollected: Number(sellerPremiumCollected) / OCTAS_PER_APT,
    },
  };
}

export async function getOptionsCount(): Promise<number> {
  const result = await viewCall("get_options_count");

  return Number(result[0]);
}

// Raw Move data (debug)
export async function getRawOptionDetails(
  optionAddress: string,
): Promise<MoveOptionDetails> {
  const normalized = AccountAddress.from(optionAddress).toString();

  const result = await viewCall("get_option_details", [normalized]);

  const [
    id,
    creator,
    buyer,
    premium,
    amount,
    creationTimestamp,
    expiryTimestamp,
    optionsType,
    optionsState,
    strikePrice,
    isListed,
    buyerPremiumPaid,
  ] = result;

  return {
    id: String(id),
    creator: String(creator),
    buyer: String(buyer),
    premium: String(premium),
    amount: String(amount),
    creationTimestamp: String(creationTimestamp),
    expiryTimestamp: String(expiryTimestamp),
    optionsType: Number(optionsType),
    optionsState: Number(optionsState),
    strikePrice: String(strikePrice),
    isListed: Boolean(isListed),
    buyerPremiumPaid: Boolean(buyerPremiumPaid),
    priceTimestamp: String(creationTimestamp),
  };
}

// Raw vault data (debug)
export async function getRawVaultStatus(
  optionAddress: string,
): Promise<MoveVaultStatus> {
  const normalized = AccountAddress.from(optionAddress).toString();

  const result = await viewCall("get_vault_status", [normalized]);

  const [collateral, sellerPremiumCollected] = result;

  return {
    collateral: String(collateral),
    sellerPremiumCollected: String(sellerPremiumCollected),
  };
}
