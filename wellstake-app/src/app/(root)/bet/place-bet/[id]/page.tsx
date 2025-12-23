"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUser } from "@/store/user";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useMemo } from "react";

export default function PlaceBetPage() {
	const { id } = useParams();

	const router = useRouter();
	const { user } = useUser();
	const queryClient = useQueryClient();

	const friendList = queryClient.getQueryData(["friends"]);

	const f = useMemo(() => {
		if (friendList) {
			return friendList?.find((f) => f.friend.username === id);
		}
	}, [friendList, id]);

	return (
		<div className="flex min-h-dvh flex-col items-center gap-6">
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
					<p className="flex gap-2 font-semibold text-xl tracking-tight">
						Place Bet
					</p>
				</div>
			</div>

			<h1 className="font-medium text-2xl tracking-tighter ">
				How much do you want to bet?
			</h1>
			<div className="flex flex-col gap-10">
				<div className="mt-8 flex flex-col items-center gap-2">
					<Avatar className="h-16 w-16 shadow-md">
						<AvatarImage
							src={
								f?.friend?.pfpUrl.length > 0
									? f?.friend?.pfpUrl
									: `https://avatar.vercel.sh/${f?.friend?.username}?rounded=60`
							}
							alt={user?.name}
						/>
						<AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
					</Avatar>
					<p>{id ?? "0xRay"}</p>
				</div>
				<div className="flex flex-col items-center ">
					<Input
						placeholder="0 USDC"
						className="h-16 border-0 bg-transparent text-center text-3xl tracking-tighter placeholder:text-center placeholder:text-2xl focus-visible:ring-0 md:text-2xl dark:bg-transparent"
						autoFocus
						type="number"
						onWheel={(e) => e.currentTarget.blur()}
					/>
					<Badge className=" bg-sandy-brown-500/20 py-0 text-sandy-brown-500">
						{user?.balance} USDC
					</Badge>
				</div>
				<div className="flex flex-col items-center gap-2 text-center">
					<p className="text-balance font-semibold text-2xl">
						3 workouts every week
					</p>
					<p className="w-fit rounded-full bg-sandy-brown-500/20 px-3 py-1 text-sandy-brown-500 text-sm">
						Ends on 31st May
					</p>
				</div>

				<Button className="mt-8 h-14 w-full bg-sandy-brown-500 font-semibold text-base text-white hover:bg-sandy-brown-500/70">
					Place bet (coming soon!)
				</Button>
			</div>
		</div>
	);
}
