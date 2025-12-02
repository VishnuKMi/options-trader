"use client";

import { useQueries, useQueryClient } from "@tanstack/react-query";
import { getOptionDetails } from "@/lib/aptos/queries";
import { queryKeys } from "@/lib/query-keys";
import type { OptionWithMetadata } from "@/types";
import { useOptionsList } from "./use-options-list";

export function useOptionsWithDetails() {
	const queryClient = useQueryClient();
	const { data: optionAddresses, ...listQuery } = useOptionsList();

	const detailsQueries = useQueries({
		queries: (optionAddresses ?? []).map((address: string) => ({
			queryKey: queryKeys.options.detail(address),
			queryFn: () => getOptionDetails(address),
			staleTime: 60 * 1000,
			initialData: () =>
				queryClient.getQueryData<OptionWithMetadata>(
					queryKeys.options.detail(address),
				),
		})),
	});

	const options =
		optionAddresses
			?.map((address, index) => {
				const queryResult = detailsQueries[index];
				if (!queryResult?.data) return null;
				return {
					...queryResult.data,
					address,
				} as OptionWithMetadata;
			})
			.filter((option): option is OptionWithMetadata => Boolean(option)) ?? [];

	const detailsLoading = detailsQueries.some((query) => query.isLoading);
	const detailsError = detailsQueries.some((query) => query.isError);
	const detailsPending = detailsQueries.some((query) => query.isPending);

	return {
		options,
		isLoading: listQuery.isLoading || detailsLoading,
		isError: listQuery.isError || detailsError,
		isPending: listQuery.isPending || detailsPending,
	};
}
