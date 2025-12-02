"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownIcon, ArrowUpIcon, Loader2 } from "lucide-react";
import { useAptosPrice } from "@/hooks/use-aptos-price";

export function PriceDisplay() {
	const { price, isLoading, priceChange, error } = useAptosPrice();

	if (error) {
		return (
			<div className="rounded-lg bg-red-50 border border-red-200 p-4">
				<p className="text-red-600 text-sm">Error: {error}</p>
			</div>
		);
	}

	if (isLoading || price == null) {
		return (
			<div className="flex items-center gap-2">
				<Loader2 className="w-5 h-5 animate-spin text-gray-400" />
				<span className="text-gray-500">Loading price...</span>
			</div>
		);
	}

	return (
		<div className="flex items-center gap-4">
			<div className="flex flex-col">
				<span className="text-xs text-gray-500 uppercase tracking-wide">
					APT Price
				</span>
				<AnimatePresence mode="wait">
					<motion.span
						key={price}
						initial={{ opacity: 0, y: -10 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 10 }}
						className="text-3xl font-bold"
					>
						${price ? (Number(price) / 1e18).toFixed(3) : "---"}
					</motion.span>
				</AnimatePresence>
			</div>

			<AnimatePresence>
				{priceChange !== 0 && (
					<motion.div
						initial={{ opacity: 0, scale: 0.8 }}
						animate={{ opacity: 1, scale: 1 }}
						exit={{ opacity: 0, scale: 0.8 }}
						className={`flex items-center gap-1 px-3 py-1.5 rounded-full ${priceChange > 0
							? "bg-green-100 text-green-700"
							: "bg-red-100 text-red-700"
							}`}
					>
						{priceChange > 0 ? (
							<ArrowUpIcon className="w-4 h-4" />
						) : (
							<ArrowDownIcon className="w-4 h-4" />
						)}
						<span className="text-sm font-semibold">
							${Math.abs(priceChange).toFixed(2)}
						</span>
					</motion.div>
				)}
			</AnimatePresence>

			{isLoading && (
				<Loader2 className="w-4 h-4 animate-spin text-blue-500" />
			)}
		</div>
	);
}
