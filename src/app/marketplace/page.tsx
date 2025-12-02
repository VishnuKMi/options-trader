"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Info, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useOptionsWithDetails } from "@/hooks/use-options-with-details";
import { useToast } from "@/hooks/use-toast";
import { buyOption } from "@/lib/aptos/mutations";
import type { OptionWithMetadata } from "@/types";
import {
	formatApt,
	formatTimestamp,
	formatUsd,
	getOptionStateLabel,
	getOptionTypeLabel,
	normalizeAddress,
	octasToApt,
	shortenAddress,
} from "@/utils/aptos";
import { OPTION_STATE, OPTION_TYPE } from "@/utils/aptos/config";

export default function MarketplacePage() {
	const { connected, signAndSubmitTransaction } = useWallet();
	const { options, isLoading } = useOptionsWithDetails();
	const { toast } = useToast();

	const [selectedOption, setSelectedOption] =
		useState<OptionWithMetadata | null>(null);
	const [loading, setLoading] = useState(false);

	const activeOptions = useMemo(
		() =>
			options.filter(
				(option) => option?.details.optionsState === OPTION_STATE.ACTIVE,
			),
		[options],
	);

	const handleBuyClick = (option: OptionWithMetadata) => {
		setSelectedOption(option);
	};

	const closeDialog = () => {
		if (loading) return;
		setSelectedOption(null);
	};

	const handleConfirmBuy = async () => {
		if (!selectedOption) return;

		setLoading(true);

		try {
			await buyOption(signAndSubmitTransaction, {
				optionAddress: normalizeAddress(selectedOption.address),
				paymentAmount: selectedOption.details.premium.toString(),
			});

			toast({
				title: "Success!",
				description: `Successfully purchased option #${selectedOption.details.id}`,
			});

			setSelectedOption(null);
		} catch (error: any) {
			console.error("Error buying option:", error);

			let errorMessage = error?.message || "Failed to buy option";

			if (errorMessage.includes("E_PREMIUM_NOT_ENOUGH")) {
				errorMessage = "Premium amount is incorrect";
			} else if (errorMessage.includes("E_OPTION_NOT_LISTED")) {
				errorMessage = "This option is no longer available";
			} else if (errorMessage.includes("E_STATE_NOT_ACTIVE")) {
				errorMessage = "This option is no longer active";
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

	const renderOptionCard = (option: OptionWithMetadata) => {
		const premiumApt = formatApt(octasToApt(Number(option.details.premium)));
		const amountApt = formatApt(octasToApt(Number(option.details.amount)));
		const strikeUsd = formatUsd(Number(option.details.strikePrice) / 100);
		const expiryLabel = formatTimestamp(Number(option.details.expiryTimestamp));
		const typeLabel = getOptionTypeLabel(option.details.optionsType);
		const isCall = option.details.optionsType === OPTION_TYPE.CALL;

		return (
			<Card key={option.address} className="border-muted bg-card/30">
				<CardHeader className="flex flex-row items-start justify-between space-y-0">
					<div>
						<div className="inline-flex items-center gap-2">
							<span
								className={`rounded-full px-3 py-1 text-xs font-semibold ${
									isCall
										? "bg-emerald-500/10 text-emerald-600"
										: "bg-rose-500/10 text-rose-600"
								}`}
							>
								{typeLabel}
							</span>
							<span className="text-xs text-muted-foreground">
								ID #{option.details.id}
							</span>
						</div>
						<CardTitle className="mt-3 text-2xl">Strike {strikeUsd}</CardTitle>
						<CardDescription>
							Expires {expiryLabel} • Created by{" "}
							<span className="font-semibold text-foreground">
								{shortenAddress(option.details.creator)}
							</span>
						</CardDescription>
					</div>
					<div className="text-right">
						<p className="text-sm text-muted-foreground">Premium</p>
						<p className="text-2xl font-semibold">{premiumApt} APT</p>
					</div>
				</CardHeader>

				<CardContent className="grid gap-4 md:grid-cols-4">
					<div>
						<p className="text-xs uppercase text-muted-foreground">Amount</p>
						<p className="text-lg font-semibold">{amountApt} APT</p>
					</div>
					<div>
						<p className="text-xs uppercase text-muted-foreground">State</p>
						<p className="text-lg font-semibold">
							{getOptionStateLabel(option.details.optionsState)}
						</p>
					</div>
					<div>
						<p className="text-xs uppercase text-muted-foreground">Address</p>
						<p className="font-mono text-sm">
							{shortenAddress(option.address)}
						</p>
					</div>
					<div className="flex items-center justify-end">
						<Button
							size="lg"
							className="w-full md:w-auto"
							disabled={
								!connected ||
								loading ||
								option.details.optionsState !== OPTION_STATE.ACTIVE
							}
							onClick={() => handleBuyClick(option)}
						>
							{loading && selectedOption?.address === option.address ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Confirming...
								</>
							) : (
								"Buy Option"
							)}
						</Button>
					</div>
				</CardContent>
			</Card>
		);
	};

	return (
		<div className="container mx-auto max-w-5xl px-4 py-8">
			<div className="mb-8">
				<h1 className="text-3xl font-bold mb-2">Marketplace</h1>
				<p className="text-muted-foreground">
					Browse active CALL and PUT options and purchase the ones that fit your
					view of the market.
				</p>
			</div>

			{!connected && (
				<Alert className="mb-6">
					<Info className="h-4 w-4" />
					<AlertDescription>
						Connect your wallet to purchase options.
					</AlertDescription>
				</Alert>
			)}

			{isLoading ? (
				<Card className="flex items-center gap-3 p-6">
					<Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
					<span>Loading options...</span>
				</Card>
			) : activeOptions.length === 0 ? (
				<Card className="p-6 text-center text-muted-foreground">
					No active options available yet. Create one or check back soon.
				</Card>
			) : (
				<div className="space-y-4">
					{activeOptions.map((option) => renderOptionCard(option))}
				</div>
			)}

			{/* Buy Dialog */}
			<Dialog
				open={Boolean(selectedOption)}
				onOpenChange={(open) => (!open ? closeDialog() : null)}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Confirm Purchase</DialogTitle>
						<DialogDescription>
							Review the option details before submitting the transaction.
						</DialogDescription>
					</DialogHeader>

					{selectedOption && (
						<div className="space-y-3 text-sm">
							<div className="flex justify-between">
								<span className="text-muted-foreground">Option Type</span>
								<span className="font-semibold">
									{getOptionTypeLabel(selectedOption.details.optionsType)}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">Strike Price</span>
								<span className="font-semibold">
									{formatUsd(Number(selectedOption.details.strikePrice) / 100)}
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">Premium</span>
								<span className="font-semibold">
									{formatApt(
										octasToApt(Number(selectedOption.details.premium)),
									)}{" "}
									APT
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">Amount</span>
								<span className="font-semibold">
									{formatApt(octasToApt(Number(selectedOption.details.amount)))}{" "}
									APT
								</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">Expires</span>
								<span className="font-semibold">
									{formatTimestamp(
										Number(selectedOption.details.expiryTimestamp),
									)}
								</span>
							</div>
						</div>
					)}

					<DialogFooter>
						<Button variant="outline" onClick={closeDialog} disabled={loading}>
							Cancel
						</Button>
						<Button
							onClick={handleConfirmBuy}
							disabled={!connected || loading || !selectedOption}
							className="gap-2"
						>
							{loading ? (
								<>
									<Loader2 className="h-4 w-4 animate-spin" />
									Confirming
								</>
							) : (
								"Confirm Purchase"
							)}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
