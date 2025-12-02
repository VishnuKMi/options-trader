"use client";

import { useQuery } from "@tanstack/react-query";
import { getAllOptions } from "@/lib/aptos/queries";
import { queryKeys } from "@/lib/query-keys";

export function useOptionsList() {
	return useQuery<string[]>({
		queryKey: queryKeys.options.list(),
		queryFn: getAllOptions,

		// Options list changes less frequently
		staleTime: 30 * 1000, // 30 seconds

		// Background refetch every minute
		refetchInterval: 60 * 1000,

		// Keep old data while refetching
		placeholderData: (prev) => prev,
	});
}
