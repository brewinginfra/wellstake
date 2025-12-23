"use client";

import LoadingCards from "@/components/shared/loading-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/lib/api";
import logger from "@/lib/logger";
import { canAddSession } from "@/services/session-check";
import { useUser } from "@/store/user";
import { usePrivy } from "@privy-io/react-auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { toast } from "sonner";

export default function HomePage() {
	const { user, isLoading: isUserLoading } = useUser();
	const { authenticated, ready } = usePrivy();
	const queryClient = useQueryClient();

	const { data, isLoading } = useQuery({
		queryKey: ["challenges"],
		queryFn: async () => {
			const { data } = await api.get("/challenge");

			return data.data;
		},
	});

	if (!authenticated && ready) {
		return redirect("/login");
	}

	async function handleSessionCreate(id: string) {
		const { data } = await api.get(`/session/${id}`);

		if (!data.status) {
			logger.error(`Session create failed: ${data.message}`);
		}

		queryClient.invalidateQueries({
			queryKey: ["challenges"],
		});
		toast.success("Session created successfully");
	}

	return (
		<div className="flex min-h-dvh flex-col gap-10 pt-10 ">
			<div className="flex flex-col gap-1">
				<p className="font-semibold text-4xl text-sandy-brown-50/50 tracking-tight ">
					Welcome back <br />{" "}
				</p>
				{isUserLoading ? (
					<Skeleton className="h-8 w-32 " />
				) : (
					<p className="font-semibold text-4xl text-sandy-brown-50 tracking-tight ">
						{user?.username}
					</p>
				)}
			</div>
			<div className=" flex flex-col gap-4">
				<p className="font-semibold text-lg tracking-tight">Your challenges</p>
				<div className="mb-24 flex flex-col gap-4">
					{isLoading ? (
						<LoadingCards />
					) : data?.length > 0 ? (
						data?.map((challenge: any) => {
							const canAdd = canAddSession(challenge);

							const participant = challenge.participants.find(
								(participant: any) => participant.userId === user?.id,
							);

							const isJoined = participant?.status === "ACTIVE";

							return (
								<Card key={challenge.id}>
									<CardContent className="flex items-center justify-between">
										<div className="flex flex-col gap-2">
											<div className="flex items-center gap-2">
												<p className="tex-base font-bold ">
													{challenge.activity}{" "}
												</p>
												<p className="rounded-full bg-sandy-brown-600/15 px-2 py-1 font-medium text-sandy-brown-500 text-xs">
													{challenge.sessionDescription}
												</p>
												<p className="rounded-full bg-sandy-brown-600/15 px-2 py-1 font-medium text-sandy-brown-500 text-xs">
													{challenge.frequency}
												</p>
												<p className="rounded-full bg-sandy-brown-600/15 px-2 py-1 font-medium text-sandy-brown-500 text-xs">
													{challenge.type}
												</p>
											</div>
											<div className="flex items-center gap-2">
												<p className="mr-5 font-semibold text-lg">
													🔥{challenge?.sessions?.length ?? 0}
												</p>
												<p className="rounded-full bg-sandy-brown-200/10 px-2 py-1 font-medium text-sandy-brown-200 text-xs">
													Ends:{" "}
													{new Date(challenge.endDate).toLocaleDateString(
														"en-US",
														{
															weekday: "short",
															month: "short",
															day: "numeric",
														},
													)}
												</p>
											</div>
										</div>
										<div>
											{challenge.type === "INDIVIDUAL" ? (
												<Button
													className="aspect-square border-2 border-sandy-brown-600 bg-sandy-brown-600/60 text-white hover:bg-sandy-brown-600"
													onClick={() => handleSessionCreate(challenge.id)}
													disabled={!canAdd}
												>
													<Check />
												</Button>
											) : !isJoined ? (
												<Link href={`/join/${challenge.id}`}>
													<Button>Join</Button>
												</Link>
											) : (
												<Link href={`/chat/${challenge.id}`}>
													<Button className="aspect-square border-2 border-sandy-brown-600 bg-sandy-brown-600/60 text-white hover:bg-sandy-brown-600">
														Chat <MessageSquareText />
													</Button>
												</Link>
											)}
										</div>
									</CardContent>
								</Card>
							);
						})
					) : (
						<div className="py-20 text-center ">No challenges found</div>
					)}
				</div>
			</div>
		</div>
	);
}
