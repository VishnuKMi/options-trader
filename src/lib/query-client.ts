import { QueryClient } from "@tanstack/react-query";

export function makeQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				// Prevent automatic refetching for stable data
				staleTime: 1000 * 60, // 1 minute default
				gcTime: 1000 * 60 * 5, // 5 minutes cache

				// Retry configuration
				retry: (failureCount, error) => {
					// Don't retry on 4xx errors
					if (error instanceof Error && error.message.includes("4")) {
						return false;
					}
					return failureCount < 2;
				},

				// Smart refetching
				refetchOnWindowFocus: "always",
				refetchOnReconnect: "always",
				refetchOnMount: true,
			},
			mutations: {
				// Retry mutations once on network errors
				retry: 1,
			},
		},
	});
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
	if (typeof window === "undefined") {
		return makeQueryClient();
	}
	if (!browserQueryClient) {
		browserQueryClient = makeQueryClient();
	}
	return browserQueryClient;
}
