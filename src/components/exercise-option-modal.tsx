"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { AlertTriangle, Loader2, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { exerciseOption } from "@/lib/aptos/mutations";
import type { OptionWithMetadata } from "@/types";
import {
	calculateProfit,
	formatApt,
	formatUsd,
	normalizeAddress,
} from "@/utils/aptos";

interface ExerciseOptionModalProps {
	option: OptionWithMetadata;
	currentPrice: number;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function ExerciseOptionModal({
	option,
	currentPrice,
	open,
	onOpenChange,
}: ExerciseOptionModalProps) {
	const { account, signAndSubmitTransaction, connected } = useWallet();
	const { toast } = useToast();

	const [loading, setLoading] = useState(false);
	const [paymentAmount, setPaymentAmount] = useState("");

	const strikePrice = option.details.strikePrice;
	const premium = option.details.premium;

	const profit = calculateProfit(
		option.details.optionsType,
		strikePrice,
		currentPrice,
		option.details.amount,
		premium,
	);

	const handleExercise = async () => {
		if (!connected || !account) {
			toast({
				title: "Wallet not connected",
				description: "Please connect your wallet",
				variant: "destructive",
			});
			return;
		}

		const paymentNum = Number.parseFloat(paymentAmount);
		if (!paymentNum || paymentNum <= 0) {
			toast({
				title: "Invalid payment",
				description: "Please enter a valid payment amount",
				variant: "destructive",
			});
			return;
		}

		setLoading(true);

		try {
			// Execute Move call (wallet adapter signer)
			await exerciseOption(signAndSubmitTransaction, {
				optionAddress: normalizeAddress(option.address),
				pythPriceUpdate: [],
			});

			toast({
				title: "Option exercised!",
				description: `Successfully exercised option #${option.details.id}`,
			});

			onOpenChange(false);
			setPaymentAmount("");
		} catch (error: any) {
			console.error("Error exercising option:", error);

			let errorMessage = error?.message || "Failed to exercise option";
			if (errorMessage.includes("0x6507")) {
				errorMessage =
					"Price data is stale. Please try again in a few seconds.";
			} else if (errorMessage.includes("E_OPTION_NOT_EXERCISABLE")) {
				errorMessage = "Option is not in the money. Cannot exercise.";
			} else if (errorMessage.includes("E_INSUFFICIENT_VAULT_BALANCE")) {
				errorMessage = "Insufficient vault balance to pay out profit.";
			}

			toast({
				title: "Transaction failed",
				description: errorMessage,
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	const isExercisable = profit > 0;
	const isExpired = Date.now() > option.details.expiryTimestamp * 1000;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Exercise Option #{option.details.id}</DialogTitle>
					<DialogDescription>
						Exercise your option and claim profits
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-4">
					<div className="flex justify-between items-center">
						<span className="text-sm text-muted-foreground">Type</span>
						<span className="font-medium">
							{option.details.optionsType === 0 ? "CALL" : "PUT"}
						</span>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-1">
							<p className="text-xs text-muted-foreground">Strike Price</p>
							<p className="text-xl font-bold">{formatUsd(strikePrice)}</p>
						</div>
						<div className="space-y-1">
							<p className="text-xs text-muted-foreground">Current Price</p>
							<p className="text-xl font-bold">{formatUsd(currentPrice)}</p>
						</div>
					</div>

					<Alert
						className={
							profit > 0
								? "bg-success/5 border-success/20"
								: "bg-destructive/5 border-destructive/20"
						}
					>
						<TrendingUp
							className={`h-4 w-4 ${
								profit > 0 ? "text-success" : "text-destructive"
							}`}
						/>
						<AlertDescription>
							<div className="font-semibold text-foreground mb-1">
								Estimated Profit
							</div>
							<div
								className={`text-2xl font-bold ${
									profit > 0 ? "text-success" : "text-destructive"
								}`}
							>
								{profit > 0 ? "+" : ""}
								{formatApt(profit)} APT
							</div>
							<p className="text-xs text-muted-foreground mt-2">
								Based on current price vs strike price
							</p>
						</AlertDescription>
					</Alert>

					{!isExercisable && (
						<Alert>
							<AlertTriangle className="h-4 w-4" />
							<AlertDescription>
								This option is not in the money. You can only exercise options
								that are profitable.
							</AlertDescription>
						</Alert>
					)}

					{isExpired && (
						<Alert className="border-destructive/20 bg-destructive/5">
							<AlertTriangle className="h-4 w-4 text-destructive" />
							<AlertDescription>
								This option has expired. You can settle it to reclaim remaining
								collateral.
							</AlertDescription>
						</Alert>
					)}

					<div className="flex gap-3 pt-4">
						<Button
							variant="outline"
							onClick={() => onOpenChange(false)}
							className="flex-1"
							disabled={loading}
						>
							Cancel
						</Button>
						<Button
							onClick={handleExercise}
							disabled={loading || !isExercisable || isExpired}
							className="flex-1"
						>
							{loading ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Exercising...
								</>
							) : (
								<>Exercise Option</>
							)}
						</Button>
					</div>

					{isExercisable && !isExpired && (
						<p className="text-xs text-center text-muted-foreground">
							💡 This transaction will automatically fetch fresh price data from
							Pyth
						</p>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
}
