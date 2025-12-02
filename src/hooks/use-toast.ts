"use client";

export function useToast() {
	return {
		toast: (options: {
			title: string;
			description?: string;
			variant?: "default" | "destructive";
		}) => {
			// Implement with your toast library (sonner, react-hot-toast, etc)
			console.log(options);
		},
	};
}
