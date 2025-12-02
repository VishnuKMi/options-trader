"use client";

import { AptosPriceServiceConnection } from "@pythnetwork/pyth-aptos-js";
import { useEffect, useState } from "react";

// Hermes endpoint
const HERMES_ENDPOINT = "https://hermes.pyth.network";

// APT/USD Price Feed ID
const APT_USD_PRICE_FEED_ID =
	"0x03ae4db29ed4ae33d323568895aa00337e658e348b37509f5372ae51f0af00d5";

// Initialize connection (shared singleton)
const pythConnection = new AptosPriceServiceConnection(HERMES_ENDPOINT);

interface PriceData {
	price: number;
	confidence: number;
	expo?: number;
}

/**
 * Real-time APT/USD price hook using WebSocket subscription
 * This provides live price updates as they happen (more efficient than polling)
 */
export function useAptosPrice() {
	const [price, setPrice] = useState<number | undefined>(undefined);
	const [confidence, setConfidence] = useState<number | undefined>(undefined);
	const [previousPrice, setPreviousPrice] = useState<number | undefined>(
		undefined,
	);
	const [isConnected, setIsConnected] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let subscribed = true;

		const setupPriceSubscription = async () => {
			try {
				// Subscribe to price feed updates via WebSocket
				pythConnection.subscribePriceFeedUpdates(
					[APT_USD_PRICE_FEED_ID],
					(priceFeed: any) => {
						if (!subscribed) return;

						try {
							// Get the price from the price feed
							const priceData: PriceData = priceFeed.getPriceUnchecked();

							// Pyth prices have an exponent - apply it to get the correct value
							// e.g., price=225836939, expo=-8 means 225836939 * 10^-8 = 2.25839
							const newPrice = priceData.price * Math.pow(10, priceData.expo || 0);
							const newConfidence = priceData.confidence * Math.pow(10, priceData.expo || 0);

							// Update previous price before setting new one
							setPrice((prev) => {
								if (prev !== undefined && prev !== newPrice) {
									setPreviousPrice(prev);
								}
								return newPrice;
							});

							setConfidence(newConfidence);
							setIsConnected(true);
							setIsLoading(false);
							setError(null);
						} catch (err) {
							console.error("Error processing price update:", err);
							setError(err instanceof Error ? err.message : "Unknown error");
							setIsLoading(false);
						}
					},
				);

				setIsConnected(true);
				setIsLoading(false);
			} catch (err) {
				console.error("Failed to subscribe to price feed:", err);
				setError(err instanceof Error ? err.message : "Failed to connect");
				setIsConnected(false);
				setIsLoading(false);
			}
		};

		setupPriceSubscription();

		// Cleanup: unsubscribe when component unmounts
		return () => {
			subscribed = false;
			try {
				pythConnection.closeWebSocket();
			} catch (err) {
				console.error("Error closing WebSocket:", err);
			}
		};
	}, []);

	const priceChange = price && previousPrice ? price - previousPrice : 0;

	return {
		price,
		confidence,
		previousPrice,
		priceChange,
		isConnected,
		isLoading,
		error,
	};
}
