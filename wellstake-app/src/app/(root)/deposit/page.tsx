"use client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyToClipboard } from "@/features/deposit/utils";
import api from "@/lib/api";
import { useUser } from "@/store/user";
import { ArrowLeft, Copy, Link2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

export default function DepositPage() {
	const { user, refetchUser } = useUser();
	const router = useRouter();

	useEffect(() => {
		if (!user) {
			return;
		}

		async function getBalance() {
			const { data } = await api.post("/user/wallet/balance", {
				address: user.walletAddress,
			});

			if (!data.status) {
				console.log(data.message);
			}

			if (Number(data.content.balance) !== Number(user?.balance)) {
				refetchUser();
				toast.success("Wallet balance updated successfully");
			}
		}

		const intervalId = setInterval(() => {
			getBalance();
		}, 15000);

		return () => clearInterval(intervalId);
	}, [user, refetchUser]);

	return (
		<div className="flex min-h-dvh w-full flex-col gap-6 ">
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
					<p className="font-semibold text-xl tracking-tight">USDC Deposit</p>
				</div>
			</div>
			<div>
				<Card className="w-full p-6">
					<div className="flex w-full flex-col space-y-2">
						<div className="flex items-center justify-between">
							<p className="text-sandy-brown-50/30 text-sm">Wallet Address</p>

							<Button
								variant="ghost"
								size="icon"
								onClick={() => copyToClipboard(user?.walletAddress)}
								aria-label="Copy wallet address"
							>
								<Copy className="h-4 w-4" />
							</Button>
						</div>
						<div className="text-wrap break-words font-mono text-md">
							{user?.walletAddress}
						</div>
					</div>

					<div className="flex flex-col space-y-2">
						<p className="text-sandy-brown-50/30 text-sm">Current Balance</p>
						<p className="px-3 font-mono text-lg">{user?.balance ?? 0} USDC</p>
					</div>

					<div className="flex flex-col gap-2 font-mono">
						<p className="text-sandy-brown-50/30 text-sm">How to deposit</p>
						<ul className="px-3">
							<li>
								1. Deposit <span className="text-sandy-brown-400">USDC</span> to
								your wallet
							</li>
							<li>
								2. Please only use{" "}
								<span className="text-sandy-brown-400">SPL Chain</span>
							</li>
							<li>
								3. Currently only available on{" "}
								<span className="text-sandy-brown-400 underline underline-offset-2">
									Solana Devnet
								</span>
							</li>
							<li>
								<Link
									href={"https://faucet.circle.com/"}
									target="_blank"
									className="flex items-center gap-2 "
								>
									4. USDC FAUCENT <Link2 />
								</Link>
							</li>
						</ul>
					</div>
				</Card>
			</div>
		</div>
	);
}
