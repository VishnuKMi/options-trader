"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Info, Loader2, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";

import { useAptosPrice } from "@/hooks/use-aptos-price";
import { useToast } from "@/hooks/use-toast";
import { createOption } from "@/lib/aptos/mutations";
import {
	aptToOctas,
	calculateCollateral,
	formatApt,
	formatUsd,
	validateCreateOption,
} from "@/utils/aptos";
import { EXPIRY_OPTIONS, OPTION_TYPE } from "@/utils/aptos/config";

export default function CreateOptionPage() {
	const { connected, signAndSubmitTransaction } = useWallet();
	const { price } = useAptosPrice();
	const { toast } = useToast();
	const router = useRouter();

	const [loading, setLoading] = useState(false);
	const [optionType, setOptionType] = useState<number>(OPTION_TYPE.CALL);
	const [strikePrice, setStrikePrice] = useState<string>("");
	const [amount, setAmount] = useState<string>("");
	const [premium, setPremium] = useState<string>("");
	const [expiryTime, setExpiryTime] = useState<string>("");

	const strikePriceNum = Number.parseFloat(strikePrice) || 0;
	const amountNum = Number.parseFloat(amount) || 0;
	const premiumNum = Number.parseFloat(premium) || 0;
	const expirySeconds = Number.parseInt(expiryTime) || 0;

	const collateral = calculateCollateral(optionType, strikePriceNum, amountNum);

	const handleCreate = async () => {
		const validationError = validateCreateOption(
			strikePriceNum,
			amountNum,
			premiumNum,
			expirySeconds,
		);

		if (validationError) {
			toast({
				title: "Validation Error",
				description: validationError,
				variant: "destructive",
			});
			return;
		}

		// UI → on-chain conversions
		const strikePriceCents = Math.floor(strikePriceNum * 100);
		const premiumOctas = aptToOctas(premiumNum);
		const amountOctas = aptToOctas(amountNum);

		setLoading(true);

		try {
			// Use wallet-adapter signer
			await createOption(signAndSubmitTransaction, {
				premium: premiumOctas.toString(),
				amount: amountOctas.toString(),
				expiryTimestamp: expirySeconds.toString(),
				optionsType: optionType,
				strikePrice: strikePriceCents.toString(),
			});

			toast({
				title: "Success!",
				description: "Option created successfully!",
			});

			// Reset form & redirect
			setStrikePrice("");
			setAmount("");
			setPremium("");
			setExpiryTime("");
			router.push("/positions");
		} catch (error: any) {
			console.error("Error creating option:", error);

			toast({
				title: "Transaction failed",
				description: error?.message || "Failed to create option",
				variant: "destructive",
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="container mx-auto px-4 py-8 max-w-3xl">
			<div className="mb-8">
				<h1 className="text-3xl font-bold mb-2">Create Option</h1>
				<p className="text-muted-foreground">
					Set your terms and lock in collateral to earn premiums
				</p>
			</div>

			{!connected && (
				<Alert className="mb-6">
					<Info className="h-4 w-4" />
					<AlertDescription>
						Connect your wallet to create options
					</AlertDescription>
				</Alert>
			)}

			<Card>
				<CardHeader>
					<CardTitle>Option Details</CardTitle>
					<CardDescription>
						Configure your option parameters below
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-6">
					{/* Option Type */}
					<div className="space-y-3">
						<Label>Option Type</Label>
						<RadioGroup
							value={optionType.toString()}
							onValueChange={(value) => setOptionType(Number.parseInt(value))}
							className="grid grid-cols-2 gap-4"
						>
							<div>
								<RadioGroupItem
									value={OPTION_TYPE.CALL.toString()}
									id="call"
									className="peer sr-only"
								/>
								<Label
									htmlFor="call"
									className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-success peer-data-[state=checked]:bg-success/5 cursor-pointer transition-all"
								>
									<TrendingUp className="mb-3 h-6 w-6" />
									<div className="text-center">
										<div className="font-semibold mb-1">CALL Option</div>
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<div className="text-xs text-muted-foreground hover:text-foreground cursor-help">
														Bet price will rise
													</div>
												</TooltipTrigger>
												<TooltipContent className="max-w-xs">
													<p>
														Profit if APT rises above the strike price. Earn the
														premium upfront.
													</p>
												</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									</div>
								</Label>
							</div>

							<div>
								<RadioGroupItem
									value={OPTION_TYPE.PUT.toString()}
									id="put"
									className="peer sr-only"
								/>
								<Label
									htmlFor="put"
									className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-destructive peer-data-[state=checked]:bg-destructive/5 cursor-pointer transition-all"
								>
									<TrendingDown className="mb-3 h-6 w-6" />
									<div className="text-center">
										<div className="font-semibold mb-1">PUT Option</div>
										<TooltipProvider>
											<Tooltip>
												<TooltipTrigger asChild>
													<div className="text-xs text-muted-foreground hover:text-foreground cursor-help">
														Bet price will fall
													</div>
												</TooltipTrigger>
												<TooltipContent className="max-w-xs">
													<p>
														Profit if APT falls below the strike price. Earn the
														premium upfront.
													</p>
												</TooltipContent>
											</Tooltip>
										</TooltipProvider>
									</div>
								</Label>
							</div>
						</RadioGroup>
					</div>

					{/* Current Price */}
					<Alert>
						<Info className="h-4 w-4" />
						<AlertDescription>
							Current APT Price:{" "}
							<span className="font-bold">{formatUsd(price!)}</span>
						</AlertDescription>
					</Alert>

					{/* Strike Price */}
					<div className="space-y-2">
						<Label htmlFor="strike">Strike Price (USD)</Label>
						<Input
							id="strike"
							type="number"
							step="0.01"
							placeholder="10.50"
							value={strikePrice}
							onChange={(e) => setStrikePrice(e.target.value)}
							className="text-lg"
						/>
						<p className="text-xs text-muted-foreground">
							The price at which the option can be exercised
						</p>
					</div>

					{/* Amount */}
					<div className="space-y-2">
						<Label htmlFor="amount">Amount (Contracts)</Label>
						<Input
							id="amount"
							type="number"
							step="1"
							min="1"
							placeholder="1"
							value={amount}
							onChange={(e) => setAmount(e.target.value)}
							className="text-lg"
						/>
						<p className="text-xs text-muted-foreground">
							Number of option contracts
						</p>
					</div>

					{/* Premium */}
					<div className="space-y-2">
						<Label htmlFor="premium">Premium (APT)</Label>
						<Input
							id="premium"
							type="number"
							step="0.01"
							placeholder="0.50"
							value={premium}
							onChange={(e) => setPremium(e.target.value)}
							className="text-lg"
						/>
						<p className="text-xs text-muted-foreground">
							Buyer’s upfront payment to you
						</p>
					</div>

					{/* Expiry */}
					<div className="space-y-2">
						<Label htmlFor="expiry">Expiry Time</Label>
						<Select value={expiryTime} onValueChange={setExpiryTime}>
							<SelectTrigger id="expiry" className="text-lg">
								<SelectValue placeholder="Select expiry time" />
							</SelectTrigger>
							<SelectContent>
								{EXPIRY_OPTIONS.map((option) => (
									<SelectItem
										key={option.value}
										value={option.value.toString()}
									>
										{option.label}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
						<p className="text-xs text-muted-foreground">
							Duration until the option expires
						</p>
					</div>

					{/* Collateral */}
					{collateral > 0 && (
						<Alert className="bg-primary/5 border-primary/20">
							<Info className="h-4 w-4 text-primary" />
							<AlertDescription>
								<div className="font-semibold text-foreground mb-1">
									Collateral Required
								</div>
								<div className="text-2xl font-bold text-primary">
									{optionType === OPTION_TYPE.CALL
										? `${formatApt(collateral)} APT`
										: formatUsd(collateral)}
								</div>
								<p className="text-xs text-muted-foreground mt-2">
									{optionType === OPTION_TYPE.CALL
										? "Lock APT equal to the contract amount"
										: "Lock APT equal to this USD value"}
								</p>
							</AlertDescription>
						</Alert>
					)}

					{/* Create Button */}
					<div className="pt-4 space-y-3">
						<Button
							onClick={handleCreate}
							disabled={!connected || loading}
							className="w-full text-lg h-12"
							size="lg"
						>
							{loading ? (
								<>
									<Loader2 className="mr-2 h-5 w-5 animate-spin" />
									Creating Option...
								</>
							) : (
								<>Create Option</>
							)}
						</Button>

						<div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
							<Link href="/marketplace" className="hover:text-foreground">
								Browse Options
							</Link>
							<span>•</span>
							<Link href="/positions" className="hover:text-foreground">
								My Positions
							</Link>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
