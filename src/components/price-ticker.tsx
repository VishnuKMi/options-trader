"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAptosPrice } from "@/hooks/use-aptos-price";
import { formatUsd } from "@/utils/aptos";

export function PriceTicker() {
	const { price, isLoading, priceChange, isConnected, error } = useAptosPrice();

	if (isLoading || price == null) {
		return (
			<Card className="p-6">
				<Skeleton className="h-8 w-32 mb-2" />
				<Skeleton className="h-12 w-48" />
			</Card>
		);
	}

	if (error) {
		return (
			<Card className="p-6 border-destructive/20 bg-destructive/5">
				<p className="text-sm text-destructive">Error: {error}</p>
			</Card>
		);
	}

	const isPositive = priceChange >= 0;

	return (
		<Card className="p-6 border-primary/20">
			<div className="flex items-start justify-between">
				<div>
					<p className="text-sm text-muted-foreground mb-1">APT Price</p>
					<div className="flex items-baseline gap-3">
						<h2 className="text-4xl font-bold">{formatUsd(price)}</h2>
						<div
							className={`flex items-center gap-1 text-sm font-medium ${
								isPositive ? "text-success" : "text-destructive"
							}`}
						>
							{isPositive ? (
								<TrendingUp className="h-4 w-4" />
							) : (
								<TrendingDown className="h-4 w-4" />
							)}
							{Math.abs(priceChange).toFixed(5)}
						</div>
					</div>
				</div>
				<div
					className={`flex h-10 w-10 items-center justify-center rounded-full ${
						isConnected ? "bg-success/10" : "bg-muted/10"
					}`}
				>
					<div
						className={`h-2 w-2 rounded-full ${
							isConnected ? "bg-success animate-pulse" : "bg-muted"
						}`}
					/>
				</div>
			</div>
			<p className="text-xs text-muted-foreground mt-4">
				{isConnected
					? "Live price updates every 10 seconds"
					: "Connecting to price feed..."}
			</p>
		</Card>
	);
}
