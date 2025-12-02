"use client";

import { MODULE_ADDRESS } from "@/constants";
import type {
  BuyOptionPayload,
  CreateOptionPayload,
  ExerciseOptionPayload,
  SettleOptionPayload,
} from "@/types";
import { getPriceUpdateData } from "@/utils/pyth-price";

// -------------------------------------------------------
// CREATE OPTION (wallet adapter signer)
// -------------------------------------------------------
export async function createOption(
  signAndSubmitTransaction: (tx: any) => Promise<any>,
  payload: CreateOptionPayload,
) {
  const tx = {
    function: `${MODULE_ADDRESS}::options::create_option`,
    typeArguments: [],
    functionArguments: [
      payload.optionsType,
      payload.strikePrice,
      payload.amount,
      payload.premium,
      payload.expiryTimestamp,
    ],
  };

  return await signAndSubmitTransaction(tx);
}

// -------------------------------------------------------
// BUY OPTION (wallet adapter signer)
// -------------------------------------------------------
export async function buyOption(
  signAndSubmitTransaction: (tx: any) => Promise<any>,
  payload: BuyOptionPayload,
) {
  const tx = {
    function: `${MODULE_ADDRESS}::options::buy_option`,
    typeArguments: [],
    functionArguments: [payload.optionAddress, payload.paymentAmount],
  };

  return await signAndSubmitTransaction(tx);
}

// -------------------------------------------------------
// EXERCISE OPTION (wallet adapter signer + Pyth price data)
// -------------------------------------------------------
export async function exerciseOption(
  signAndSubmitTransaction: (tx: any) => Promise<any>,
  payload: ExerciseOptionPayload,
) {
  const updateData = await getPriceUpdateData();

  const tx = {
    function: `${MODULE_ADDRESS}::options::exercise_option`,
    typeArguments: [],
    functionArguments: [updateData, payload.optionAddress],
  };

  return await signAndSubmitTransaction(tx);
}

// -------------------------------------------------------
// SETTLE OPTION (wallet adapter signer)
// -------------------------------------------------------
export async function settleExpiredOption(
  signAndSubmitTransaction: (tx: any) => Promise<any>,
  payload: SettleOptionPayload,
) {
  const tx = {
    function: `${MODULE_ADDRESS}::options::settle_expired_option`,
    typeArguments: [],
    functionArguments: [payload.optionAddress],
  };

  return await signAndSubmitTransaction(tx);
}