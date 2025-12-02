"use client";

import { useEffect, useState } from "react";

interface PriceData {
	price: number | undefined;
	confidence: number | undefined;
	previousPrice: number | undefined;
	priceChange: number;
	isConnected: boolean;
	isLoading: boolean;
	error: string | null;
}

/**
 * Fetches price data from server API.
 */
async function fetchPrice(): Promise<{ price: number; confidence: number }> {
	const res = await fetch("/api/get-price");
	if (!res.ok) throw new Error("Failed to fetch price data from server");
	return res.json();
}

/**
 * Real-time APT/USD price hook using polling from server API
 */
export function useAptosPrice(pollInterval = 5000): PriceData {
	const [price, setPrice] = useState<number | undefined>(undefined);
	const [confidence, setConfidence] = useState<number | undefined>(undefined);
	const [previousPrice, setPreviousPrice] = useState<number | undefined>(undefined);
	const [isConnected, setIsConnected] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let mounted = true;
		const intervalId: ReturnType<typeof setInterval> = setInterval(async () => {
			try {
				const data = await fetchPrice();
				if (!mounted) return;

				setPrice((prev) => {
					if (prev !== undefined && prev !== data.price) setPreviousPrice(prev);
					return data.price;
				});
				setConfidence(data.confidence);
				setIsConnected(true);
				setIsLoading(false);
				setError(null);
			} catch (err: any) {
				if (!mounted) return;
				setError(err.message || "Unknown error fetching price");
				setIsConnected(false);
				setIsLoading(false);
			}
		}, pollInterval);

		return () => {
			mounted = false;
			clearInterval(intervalId);
		};
	}, [pollInterval]);


	const priceChange = price && previousPrice ? price - previousPrice : 0;

	return { price, confidence, previousPrice, priceChange, isConnected, isLoading, error };
}
