export const queryKeys = {
	price: {
		all: ["price"] as const,
		current: () => [...queryKeys.price.all, "current"] as const,
	},
	options: {
		all: ["options"] as const,
		list: () => [...queryKeys.options.all, "list"] as const,
		count: () => [...queryKeys.options.all, "count"] as const,
		detail: (address: string) =>
			[...queryKeys.options.all, "detail", address] as const,
		details: (addresses: string[]) =>
			[...queryKeys.options.all, "details", ...addresses] as const,
		byState: (state: number) =>
			[...queryKeys.options.all, "byState", state] as const,
	},
	user: {
		all: ["user"] as const,
		ownedOptions: (address: string) =>
			[...queryKeys.user.all, "owned", address] as const,
		createdOptions: (address: string) =>
			[...queryKeys.user.all, "created", address] as const,
	},
} as const;
