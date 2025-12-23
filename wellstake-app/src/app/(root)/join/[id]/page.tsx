"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { prepareSponsoredTransaction } from "@/features/wallet/utils/createSponsoredTx";
import { createUSDCTransferInstructions } from "@/features/wallet/utils/createTransferInstruction";
import api from "@/lib/api";
import logger from "@/lib/logger";
import { useUser } from "@/store/user";
import { useSolanaWallets } from "@privy-io/react-auth";
import { PublicKey } from "@solana/web3.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

export default function JoinPage() {
	const { id } = useParams();
	const { user } = useUser();
	const router = useRouter();
	const queryClient = useQueryClient();

	const { wallets, ready } = useSolanaWallets();
	const embeddedWallet = wallets.find(
		(wallet) => wallet.walletClientType === "privy",
	);

	const { data: challengeData, isLoading } = useQuery({
		queryKey: ["challenges", id],
		queryFn: async () => {
			const { data } = await api.get(`/challenge/${id}`);

			return data.content;
		},
	});

	async function handleJoinChallenge() {
		try {
			if (user?.balance < Number(challengeData.stakeAmount)) {
				toast.error(
					"Insufficient balance, please deposit some USDC before joining!",
				);
				return;
			}

			const { data } = await api.get(`/challenge/${id}/join`);

			if (!data.status) {
				toast.error(data.message);
				return;
			}

			const instruction = await createUSDCTransferInstructions({
				sender: new PublicKey(user.walletAddress),
				receiver: new PublicKey("D31noenMfvDaMtZK3tRAhxzXTkET77R9ihb7QNxnytQV"),
				amount: Number(challengeData.stakeAmount),
				payer: new PublicKey("D31noenMfvDaMtZK3tRAhxzXTkET77R9ihb7QNxnytQV"),
			});

			const txId = await prepareSponsoredTransaction(
				[...instruction],
				"D31noenMfvDaMtZK3tRAhxzXTkET77R9ihb7QNxnytQV",
				embeddedWallet,
			);

			const transation = data.content.transaction;

			await api.post(`/transaction/${transation.id}/update`, {
				txId,
			});

			queryClient.invalidateQueries({
				queryKey: ["challenges"],
			});
			toast.success("Joined challenge successfully");
			router.push("/home");
		} catch (error) {
			logger.error(`Error joining challenge: ${error}`);
		}
	}

	return (
		<div className="flex min-h-screen flex-col gap-8 p-2">
			<div className="flex w-full items-center justify-between">
				<div className="flex w-full items-center gap-4 border-b pb-4">
					<Button
						onClick={() => router.back()}
						className="aspect-square"
						variant={"ghost"}
						size={"icon"}
					>
						<ArrowLeft />
					</Button>
					<p className="font-semibold text-xl tracking-tight">Join Challenge</p>
				</div>
			</div>
			<Card className="w-full p-6">
				{isLoading && <Skeleton className="h-14 flex-1" />}
				{!isLoading && challengeData && (
					<>
						<div className="flex flex-col space-y-2">
							<p className="text-sandy-brown-50/30 text-sm">Challenge Type</p>
							<p className="px-3 font-mono text-lg">{challengeData.type}</p>
						</div>

						<div className="flex flex-col space-y-2">
							<p className="text-sandy-brown-50/30 text-sm">Activity Type</p>
							<p className="px-3 font-mono text-lg">{challengeData.activity}</p>
						</div>

						<div className="flex flex-col space-y-2">
							<p className="text-sandy-brown-50/30 text-sm">Frequency</p>
							<p className="px-3 font-mono text-lg">
								{challengeData.frequency}
							</p>
						</div>

						<div className="flex flex-col space-y-2">
							<p className="text-sandy-brown-50/30 text-sm">Stake Amount</p>
							<p className="px-3 font-mono text-lg">
								{challengeData.stakeAmount} USDC
							</p>
						</div>

						<div className="flex w-full flex-col gap-4">
							<Button
								className="h-14 bg-sandy-brown-600 text-white hover:bg-sandy-brown-600/80"
								onClick={handleJoinChallenge}
								disabled={!ready}
							>
								Join by sending {challengeData.stakeAmount} USDC
							</Button>
						</div>
					</>
				)}
			</Card>
		</div>
	);
}
