"use client";

import LoadingCards from "@/components/shared/loading-cards";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import api from "@/lib/api";
import { useUser } from "@/store/user";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Goal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function BettingPage() {
	const router = useRouter();
	const { user } = useUser();

	const { data: friendsData, isLoading } = useQuery({
		queryKey: ["friends"],
		queryFn: async () => {
			const { data } = await api.get("/friend/list");

			return data.data;
		},
	});

	return (
		<div className="flex min-h-dvh w-full flex-col gap-6">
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
						<Goal /> Bet
					</p>
				</div>
			</div>
			<div className="mt-5 flex flex-col gap-4 pb-20 ">
				<h1 className="font-semibold text-4xl tracking-tighter">
					Bet on your friend's fitness goals!
				</h1>

				<div className="flex flex-col gap-5">
					<p className="text-xl tracking-tighter">
						Who do you want to challenge?
					</p>

					<div className=" grid grid-cols-1 gap-4">
						{isLoading && <LoadingCards />}
						{friendsData?.map((f) => (
							<Link href={`/bet/place-bet/${f?.friend?.username}`} key={f.id}>
								<Card className="flex h-fit flex-row items-center gap-8 px-6">
									<div className="flex flex-col items-center gap-2">
										<Avatar className="h-16 w-16 shadow-md">
											<AvatarImage
												src={
													f.friend?.pfpUrl.length > 0
														? f.friend.pfpUrl
														: `https://avatar.vercel.sh/${f?.friend?.username}?rounded=60`
												}
												alt={user?.name}
											/>
											<AvatarFallback>{f.friend.name.charAt(0)}</AvatarFallback>
										</Avatar>
										<p>{f?.friend?.username}</p>
									</div>
									<div className="flex flex-col gap-2">
										<p className="text-balance font-semibold text-2xl">
											3 workouts every week
										</p>
										<p className="w-fit rounded-full bg-sandy-brown-500/20 px-3 py-1 text-sandy-brown-500 text-sm">
											Ends on 31st May
										</p>
									</div>
								</Card>
							</Link>
						))}
					</div>
				</div>
			</div>
		</div>
	);
}
