import { AccountAddress, Network } from "@aptos-labs/ts-sdk";
import { isAptosNetwork, NetworkInfo } from "@aptos-labs/wallet-adapter-react";

export const isValidNetworkName = (network: NetworkInfo | null) => {
  if (isAptosNetwork(network)) {
    return Object.values<string | undefined>(Network).includes(network?.name);
  }
  // If the configured network is not an Aptos network, i.e is a custom network
  // we resolve it as a valid network name
  return true;
};

export function isSameAddress(
  a?: string | `0x${string}` | AccountAddress,
  b?: string | `0x${string}` | AccountAddress,
): boolean {
  if (!a || !b) return false;

  return (
    AccountAddress.from(a).toString().toLowerCase() ===
    AccountAddress.from(b).toString().toLowerCase()
  );
}
