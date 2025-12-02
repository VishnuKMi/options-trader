"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useQuery } from "@tanstack/react-query";
import { getAllOptions, getOptionsCount } from "@/lib/aptos/queries";
import { isSameAddress } from "@/utils/helpers";
import { queryKeys } from "@/lib/query-keys";

export function useOptionsStats() {
  const { account } = useWallet();
  const userAddress = account?.address;

  const { data, isLoading } = useQuery({
    queryKey: [...queryKeys.options.all, "stats", userAddress ?? "no-user"],

    enabled: true,
    refetchInterval: 15_000,

    queryFn: async () => {
      const countStr = await getOptionsCount();
      const totalCount = Number(countStr);

      const optionAddresses = totalCount > 0 ? await getAllOptions() : [];

      const activeOptions = totalCount;

      const yourPositions = userAddress
        ? optionAddresses.filter((opt) => isSameAddress(opt, userAddress))
            .length
        : 0;

      return {
        totalOptions: totalCount,
        activeOptions,
        yourPositions,
      };
    },
  });

  return {
    stats: data ?? {
      totalOptions: 0,
      activeOptions: 0,
      yourPositions: 0,
    },
    loading: isLoading,
  };
}
