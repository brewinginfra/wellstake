"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { copyToClipboard } from "@/features/deposit/utils";
import api from "@/lib/api";
import { useLogout, useUser } from "@/store/user";
import { useQuery } from "@tanstack/react-query";
import { Copy, LogOut, Users2, Wallet } from "lucide-react";
import { redirect, useRouter } from "next/navigation";

export default function ProfilePage() {
	const router = useRouter();

	const { user, isLoading } = useUser();
	const logout = useLogout();

	const { data: balance } = useQuery({
		queryKey: ["user-balance", user?.id],
		queryFn: async () => {
			const { data } = await api.post("/user/wallet/balance", {
				address: user.walletAddress,
			});

			return data.content.balance;
		},
	});

	if (isLoading) {
		return <div>Loading...</div>;
	}

	if (!user) {
		return redirect("/");
	}

	const handleLogout = () => {
		logout();
		router.push("/");
	};

	const handleDeposit = () => {
		router.push("/deposit");
	};

	const formatWalletAddress = (address: string) => {
		if (!address) return "";
		return `${address.slice(0, 6)}...${address.slice(-4)}`;
	};

	return (
		<div className="flex min-h-dvh w-full flex-col gap-6 ">
			<div className="mx-auto flex w-full max-w-md flex-col items-center justify-center space-y-6">
				{/* Profile Header */}
				<div className="flex w-full flex-col items-center space-y-4">
					<Avatar className="h-24 w-24 shadow-md">
						<AvatarImage
							src={
								user?.pfpUrl?.length > 0
									? user?.pfpUrl
									: `https://avatar.vercel.sh/${user?.username}?rounded=60`
							}
							alt={user?.name}
						/>
						<AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
					</Avatar>
					<div className="text-center">
						<h1 className="font-bold text-2xl">{user.name}</h1>
						<p className="text-gray-500">{user.username}</p>
					</div>
				</div>

				{/* Wallet Card */}
				<Card className="w-full p-6">
					<div className="flex flex-col space-y-2">
						<p className="text-sandy-brown-50/30 text-sm">Wallet Address</p>
						<div className="flex items-center justify-between rounded-lg p-3">
							<p className="font-mono text-lg">
								{formatWalletAddress(user.walletAddress)}
							</p>
							<Button
								variant="ghost"
								size="icon"
								onClick={() => copyToClipboard(user.walletAddress)}
								aria-label="Copy wallet address"
							>
								<Copy className="h-4 w-4" />
							</Button>
						</div>
					</div>

					<div className="flex flex-col space-y-2">
						<p className="text-sandy-brown-50/30 text-sm">Current Balance</p>
						<p className="px-3 font-mono text-lg">
							{balance ?? user?.balance ?? 0} USDC
						</p>
					</div>
					<div className="flex w-full flex-col gap-4">
						<div className="flex w-full gap-4">
							<Button
								className="flex-1 bg-sandy-brown-600 text-white hover:bg-sandy-brown-600/80"
								onClick={handleDeposit}
							>
								<Wallet className="mr-2 h-4 w-4" />
								Deposit Funds
							</Button>
							<Button
								className="flex-1 bg-sandy-brown-600 text-white hover:bg-sandy-brown-600/80"
								onClick={() => router.push("/friends")}
							>
								<Users2 className="mr-2 h-4 w-4" />
								Friends
							</Button>
						</div>

						<Button
							variant="outline"
							className="w-full border-red-300 text-sandy-brown-600 hover:bg-red-50 hover:text-sandy-brown-500"
							onClick={handleLogout}
						>
							<LogOut className="mr-2 h-4 w-4" />
							Logout
						</Button>
					</div>
				</Card>

				{/* Account Actions */}
			</div>
		</div>
	);
}
