"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { AlertTriangle, CheckCircle2, Clock, Loader2 } from "lucide-react";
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
import { settleExpiredOption } from "@/lib/aptos/mutations";
import type { OptionWithMetadata } from "@/types";
import { formatApt, normalizeAddress } from "@/utils/aptos";

interface SettleOptionModalProps {
	option: OptionWithMetadata;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSuccess?: () => void;
}

export function SettleOptionModal({
	option,
	open,
	onOpenChange,
	onSuccess,
}: SettleOptionModalProps) {
	const { account, signAndSubmitTransaction, connected } = useWallet();
	const { toast } = useToast();

	const [loading, setLoading] = useState(false);

	const collateral = option.vault.collateral;
	const premium = option.details.premium;
	const isExpired = Date.now() > option.details.expiryTimestamp * 1000;

	const handleSettle = async () => {
		if (!connected || !account) {
			toast({
				title: "Wallet not connected",
				description: "Please connect your wallet",
				variant: "destructive",
			});
			return;
		}

		if (!isExpired) {
			toast({
				title: "Option not expired",
				description: "You can only settle expired options",
				variant: "destructive",
			});
			return;
		}

		setLoading(true);

		try {
			await settleExpiredOption(signAndSubmitTransaction, {
				optionAddress: normalizeAddress(option.address),
			});

			toast({
				title: "Option settled!",
				description: `Successfully settled option #${option.details.id} and reclaimed ${formatApt(
					collateral,
				)} APT`,
			});

			onSuccess?.();
			onOpenChange(false);
		} catch (error: any) {
			console.error("Error settling option:", error);

			let errorMessage = error?.message || "Failed to settle option";
			if (errorMessage.includes("E_OPTION_NOT_EXPIRED")) {
				errorMessage = "Option has not expired yet";
			} else if (errorMessage.includes("E_UNAUTHORIZED")) {
				errorMessage = "Only the option creator can settle";
			} else if (errorMessage.includes("E_STATE_NOT_ACTIVE")) {
				errorMessage = "Option is already settled or exercised";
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

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Settle Expired Option #{option.details.id}</DialogTitle>
					<DialogDescription>
						Reclaim your collateral from this expired option
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-4">
					<div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
						<span className="text-sm text-muted-foreground">Status</span>
						<span
							className={`font-medium ${
								isExpired ? "text-destructive" : "text-yellow-500"
							}`}
						>
							{isExpired ? "Expired" : "Active"}
						</span>
					</div>

					{!isExpired && (
						<Alert>
							<Clock className="h-4 w-4" />
							<AlertDescription>
								This option expires in{" "}
								{Math.ceil(
									(option.details.expiryTimestamp * 1000 - Date.now()) /
										(1000 * 60 * 60),
								)}{" "}
								hours
							</AlertDescription>
						</Alert>
					)}

					<Alert className="bg-success/5 border-success/20">
						<CheckCircle2 className="h-4 w-4 text-success" />
						<AlertDescription>
							<div className="font-semibold text-foreground mb-1">
								Collateral to Reclaim
							</div>
							<div className="text-2xl font-bold text-success">
								{formatApt(collateral)} APT
							</div>
							<p className="text-xs text-muted-foreground mt-2">
								Your locked collateral will be returned to your wallet
							</p>
						</AlertDescription>
					</Alert>

					{option.details.buyer !== option.details.creator && (
						<div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
							<span className="text-sm text-muted-foreground">
								Premium Earned
							</span>
							<span className="font-semibold text-success">
								{formatApt(premium)} APT
							</span>
						</div>
					)}

					{!isExpired && (
						<Alert className="border-yellow-500/20 bg-yellow-500/5">
							<AlertTriangle className="h-4 w-4 text-yellow-500" />
							<AlertDescription className="text-sm">
								This option is still active. You can only settle expired
								options.
							</AlertDescription>
						</Alert>
					)}

					{isExpired && (
						<Alert>
							<AlertDescription className="text-xs">
								This option has expired and was not exercised. Settling will
								return your collateral.
							</AlertDescription>
						</Alert>
					)}

					<div className="flex gap-3 pt-2">
						<Button
							variant="outline"
							onClick={() => onOpenChange(false)}
							className="flex-1"
							disabled={loading}
						>
							Cancel
						</Button>

						<Button
							onClick={handleSettle}
							disabled={loading || !isExpired}
							className="flex-1"
						>
							{loading ? (
								<>
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									Settling...
								</>
							) : (
								<>Settle Option</>
							)}
						</Button>
					</div>

					{isExpired && (
						<p className="text-xs text-center text-muted-foreground">
							💡 No additional fees required — this action only returns your
							collateral
						</p>
					)}
				</div>
			</DialogContent>
		</Dialog>
	);
}
