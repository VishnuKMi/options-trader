"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useQuery } from "@tanstack/react-query";
import { getAllOptions, getOptionDetails } from "@/lib/aptos/queries";
import { queryKeys } from "@/lib/query-keys";
import type { OptionWithMetadata, UserPositions } from "@/types";

export function useUserPositions(): UserPositions {
  const { account } = useWallet();

  // Fetch all option addresses
  const { data: allOptionAddresses = [], isLoading: isLoadingAddresses } =
    useQuery<string[]>({
      queryKey: queryKeys.options.list(),
      queryFn: getAllOptions,
      staleTime: 30 * 1000,
      refetchInterval: 60 * 1000,
      enabled: !!account?.address,
    });

  // Fetch detailed data for all options in parallel
  const { data: allOptionsData = [], isLoading: isLoadingDetails } =
    useQuery<OptionWithMetadata[]>({
      queryKey: queryKeys.options.details(allOptionAddresses),
      queryFn: async () => {
        if (!allOptionAddresses.length) return [];

        // Use Promise.allSettled for better error handling
        const optionDetails = await Promise.allSettled(
          allOptionAddresses.map(async (address) => {
            try {
              const result = await getOptionDetails(address);
              return {
                address: address,
                details: result.details,
                vault: result.vault,
              } as OptionWithMetadata;
            } catch (error) {
              console.error(`Failed to fetch details for option ${address}:`, error);
              return null;
            }
          })
        );

        // Filter successful results
        return optionDetails
          .map((result) => {
            if (result.status === 'fulfilled' && result.value !== null) {
              return result.value;
            }
            return null;
          })
          .filter((option): option is OptionWithMetadata => option !== null);
      },
      enabled: allOptionAddresses.length > 0,
      staleTime: 30 * 1000,
      refetchInterval: 60 * 1000,
      retry: 2,
      retryDelay: 1000,
    });

  // Convert account address to string for comparison
  const currentUserAddress = account?.address?.toString();

  // Filter user's positions
  const userPositions = allOptionsData.filter(
    (option) =>
      currentUserAddress &&
      (option.details.creator === currentUserAddress || option.details.buyer === currentUserAddress)
  );

  // Separate owned vs created options
  const ownedOptions = userPositions.filter(
    (option) => option.details.buyer === currentUserAddress
  );

  const createdOptions = userPositions.filter(
    (option) => option.details.creator === currentUserAddress
  );

  return {
    ownedOptions,
    createdOptions,
    loading: isLoadingAddresses || isLoadingDetails,
    totalOptions: allOptionsData.length,
    userPositionsCount: userPositions.length,
  };
}
