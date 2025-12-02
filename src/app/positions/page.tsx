"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import {
	Clock,
	FileX,
	Info,
	TrendingDown,
	TrendingUp,
	Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ExerciseOptionModal } from "@/components/exercise-option-modal";
import { SettleOptionModal } from "@/components/settle-option-modal";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAptosPrice } from "@/hooks/use-aptos-price";
import { useUserPositions } from "@/hooks/use-user-positions";
import type { OptionWithMetadata } from "@/types";
import {
	calculateProfit,
	formatApt,
	formatUsd,
	getOptionStateLabel,
	getOptionTypeLabel,
	getTimeRemaining,
	isExpired,
	isInTheMoney,
} from "@/utils/aptos";
import { OPTION_STATE, OPTION_TYPE } from "@/utils/aptos/config";

export default function PositionsPage() {
	const { connected } = useWallet();
	const { ownedOptions, createdOptions, loading } = useUserPositions();
	const { price: currentPrice } = useAptosPrice();

	const price = currentPrice ?? 0; // Provide fallback value

	const [selectedOption, setSelectedOption] =
		useState<OptionWithMetadata | null>(null);
	const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
	const [settleModalOpen, setSettleModalOpen] = useState(false);

	if (!connected) {
		return (
			<div className="container mx-auto px-4 py-8">
				<h1 className="text-3xl font-bold mb-8">My Positions</h1>
				<Card className="p-12">
					<div className="text-center">
						<Wallet className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
						<h3 className="text-xl font-semibold mb-2">Wallet Not Connected</h3>
						<p className="text-muted-foreground mb-6">
							Connect your wallet to view your positions
						</p>
					</div>
				</Card>
			</div>
		);
	}

	if (loading) {
		return (
			<div className="container mx-auto px-4 py-8">
				<Skeleton className="h-10 w-64 mb-8" />
				<Skeleton className="h-96" />
			</div>
		);
	}

	const handleExercise = (option: OptionWithMetadata) => {
		setSelectedOption(option);
		setExerciseModalOpen(true);
	};

	const handleSettle = (option: OptionWithMetadata) => {
		setSelectedOption(option);
		setSettleModalOpen(true);
	};

	return (
		<div className="container mx-auto px-4 py-8">
			<div className="mb-8">
				<h1 className="text-3xl font-bold mb-2">My Positions</h1>
				<p className="text-muted-foreground">
					Manage your owned and created options
				</p>
			</div>

			<Tabs defaultValue="owned" className="space-y-6">
				<TabsList>
					<TabsTrigger value="owned" className="gap-2">
						<Wallet className="h-4 w-4" />
						Options You Own ({ownedOptions.length})
					</TabsTrigger>
					<TabsTrigger value="created" className="gap-2">
						<TrendingUp className="h-4 w-4" />
						Options You Created ({createdOptions.length})
					</TabsTrigger>
				</TabsList>

				<TabsContent value="owned" className="space-y-4">
					{ownedOptions.length === 0 ? (
						<Card className="p-12">
							<div className="text-center text-muted-foreground">
								<FileX className="h-16 w-16 mx-auto mb-4 opacity-50" />
								<p className="text-lg mb-2">No options owned</p>
								<p className="text-sm mb-6">
									Buy options from the marketplace to start trading
								</p>
								<Link href="/marketplace">
									<Button>Browse Marketplace</Button>
								</Link>
							</div>
						</Card>
					) : (
						ownedOptions.map((option) => (
							<OwnedOptionCard
								key={option.address}
								option={option}
								currentPrice={price}
								onExercise={() => handleExercise(option)}
							/>
						))
					)}
				</TabsContent>

				<TabsContent value="created" className="space-y-4">
					{createdOptions.length === 0 ? (
						<Card className="p-12">
							<div className="text-center text-muted-foreground">
								<FileX className="h-16 w-16 mx-auto mb-4 opacity-50" />
								<p className="text-lg mb-2">No options created</p>
								<p className="text-sm mb-6">
									Create options to earn premiums from buyers
								</p>
								<Link href="/create">
									<Button>Create Option</Button>
								</Link>
							</div>
						</Card>
					) : (
						createdOptions.map((option) => (
							<CreatedOptionCard
								key={option.address}
								option={option}
								currentPrice={price}
								onSettle={() => handleSettle(option)}
							/>
						))
					)}
				</TabsContent>
			</Tabs>

			{selectedOption && (
				<>
					<ExerciseOptionModal
						option={selectedOption}
						currentPrice={price}
						open={exerciseModalOpen}
						onOpenChange={setExerciseModalOpen}
					/>
					<SettleOptionModal
						option={selectedOption}
						open={settleModalOpen}
						onOpenChange={setSettleModalOpen}
					/>
				</>
			)}
		</div>
	);
}

function OwnedOptionCard({
	option,
	currentPrice,
	onExercise,
}: {
	option: OptionWithMetadata;
	currentPrice: number;
	onExercise: () => void;
}) {
	// Access data through the nested structure
	const strikePrice = option.details.strikePrice;
	const premium = option.details.premium;
	const itm = isInTheMoney(
		option.details.optionsType,
		strikePrice,
		currentPrice,
	);
	const expired = isExpired(option.details.expiryTimestamp);
	const profit = calculateProfit(
		option.details.optionsType,
		strikePrice,
		currentPrice,
		option.details.amount,
		premium,
	);
	const canExercise =
		itm && !expired && option.details.optionsState === OPTION_STATE.ACTIVE;

	return (
		<Card>
			<CardContent className="p-6">
				<div className="flex items-start justify-between gap-4">
					<div className="flex-1 space-y-4">
						<div className="flex items-center gap-3">
							<Badge
								variant="outline"
								className={
									option.details.optionsType === OPTION_TYPE.CALL
										? "badge-call"
										: "badge-put"
								}
							>
								{option.details.optionsType === OPTION_TYPE.CALL ? (
									<TrendingUp className="h-3 w-3 mr-1" />
								) : (
									<TrendingDown className="h-3 w-3 mr-1" />
								)}
								{getOptionTypeLabel(option.details.optionsType)} #
								{option.details.id}
							</Badge>

							<Badge
								variant={
									option.details.optionsState === OPTION_STATE.ACTIVE
										? "default"
										: option.details.optionsState === OPTION_STATE.EXERCISED
											? "secondary"
											: "outline"
								}
							>
								{getOptionStateLabel(option.details.optionsState)}
							</Badge>

							{itm && option.details.optionsState === OPTION_STATE.ACTIVE && (
								<Badge variant="default" className="badge-itm">
									In-the-Money
								</Badge>
							)}
						</div>

						<div className="grid gap-4 md:grid-cols-5">
							<div>
								<p className="text-xs text-muted-foreground mb-1">
									Strike Price
								</p>
								<p className="font-semibold">{formatUsd(strikePrice)}</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">
									Current Price
								</p>
								<p className="font-semibold">{formatUsd(currentPrice)}</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">
									Premium Paid
								</p>
								<p className="font-semibold">{formatApt(premium)} APT</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">
									Potential Profit
								</p>
								<p
									className={`font-semibold ${profit > 0 ? "text-success" : profit < 0 ? "text-destructive" : ""}`}
								>
									{profit > 0 ? "+" : ""}
									{formatApt(profit)} APT
								</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">Expires In</p>
								<div className="flex items-center gap-1">
									<Clock className="h-3 w-3 text-muted-foreground" />
									<p className="font-semibold text-sm">
										{getTimeRemaining(option.details.expiryTimestamp)}
									</p>
								</div>
							</div>
						</div>

						{!canExercise &&
							option.details.optionsState === OPTION_STATE.ACTIVE && (
								<Alert>
									<Info className="h-4 w-4" />
									<AlertDescription className="text-xs">
										{expired
											? "This option has expired and cannot be exercised"
											: "This option is out-of-the-money and cannot be exercised yet"}
									</AlertDescription>
								</Alert>
							)}
					</div>

					<Button
						onClick={onExercise}
						disabled={!canExercise}
						size="sm"
						className="min-w-[100px]"
					>
						{option.details.optionsState === OPTION_STATE.EXERCISED
							? "Exercised"
							: expired
								? "Expired"
								: "Exercise"}
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}

function CreatedOptionCard({
	option,
	currentPrice,
	onSettle,
}: {
	option: OptionWithMetadata;
	currentPrice: number;
	onSettle: () => void;
}) {
	// Access data through the nested structure
	const strikePrice = option.details.strikePrice;
	const premium = option.details.premium;
	const expired = isExpired(option.details.expiryTimestamp);
	const canSettle =
		expired && option.details.optionsState === OPTION_STATE.ACTIVE;
	const hasBuyer = option.details.buyer !== option.details.creator;

	return (
		<Card>
			<CardContent className="p-6">
				<div className="flex items-start justify-between gap-4">
					<div className="flex-1 space-y-4">
						<div className="flex items-center gap-3">
							<Badge
								variant="outline"
								className={
									option.details.optionsType === OPTION_TYPE.CALL
										? "badge-call"
										: "badge-put"
								}
							>
								{option.details.optionsType === OPTION_TYPE.CALL ? (
									<TrendingUp className="h-3 w-3 mr-1" />
								) : (
									<TrendingDown className="h-3 w-3 mr-1" />
								)}
								{getOptionTypeLabel(option.details.optionsType)} #
								{option.details.id}
							</Badge>

							<Badge
								variant={
									option.details.optionsState === OPTION_STATE.ACTIVE
										? "default"
										: option.details.optionsState === OPTION_STATE.EXERCISED
											? "secondary"
											: "outline"
								}
							>
								{getOptionStateLabel(option.details.optionsState)}
							</Badge>

							{!hasBuyer && (
								<Badge variant="outline">Available for Purchase</Badge>
							)}
						</div>

						<div className="grid gap-4 md:grid-cols-5">
							<div>
								<p className="text-xs text-muted-foreground mb-1">
									Strike Price
								</p>
								<p className="font-semibold">{formatUsd(strikePrice)}</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">
									Current Price
								</p>
								<p className="font-semibold">{formatUsd(currentPrice)}</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">Premium</p>
								<p className="font-semibold text-success">
									{hasBuyer ? "Collected" : "Pending"}: {formatApt(premium)} APT
								</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">Collateral</p>
								<p className="font-semibold">
									{formatApt(option.vault.collateral)} APT
								</p>
							</div>

							<div>
								<p className="text-xs text-muted-foreground mb-1">Expires In</p>
								<div className="flex items-center gap-1">
									<Clock className="h-3 w-3 text-muted-foreground" />
									<p className="font-semibold text-sm">
										{getTimeRemaining(option.details.expiryTimestamp)}
									</p>
								</div>
							</div>
						</div>

						{canSettle && (
							<Alert className="bg-warning/5 border-warning/20">
								<Info className="h-4 w-4 text-warning" />
								<AlertDescription className="text-xs">
									This option has expired. Settle it to reclaim your collateral.
								</AlertDescription>
							</Alert>
						)}
					</div>

					<Button
						onClick={onSettle}
						disabled={!canSettle}
						size="sm"
						variant={canSettle ? "default" : "secondary"}
						className="min-w-[100px]"
					>
						{option.details.optionsState === OPTION_STATE.EXPIRED
							? "Settled"
							: expired
								? "Settle"
								: "Active"}
					</Button>
				</div>
			</CardContent>
		</Card>
	);
}
