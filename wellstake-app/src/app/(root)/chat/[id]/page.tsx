"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ChatBox from "@/features/chat/components/chat";
import api from "@/lib/api";
import { useUser } from "@/store/user";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

export default function ChatPage() {
	const { id } = useParams();
	const { user } = useUser();
	const router = useRouter();

	const { data, isLoading } = useQuery({
		queryKey: ["challenge", id],
		queryFn: async () => {
			const { data } = await api.get(`/challenge/${id}`);

			return data.content;
		},
	});

	const isParticipant = data?.participants.find((p) => p.userId === user?.id);

	if (!(isParticipant || isLoading)) {
		return <div>You are not a participant</div>;
	}

	return (
		<div className="flex min-h-dvh w-full flex-col gap-4 pt-2">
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
					{isLoading ? (
						<Skeleton className="h-12 w-1/2 " />
					) : (
						<div className="flex flex-col gap-2">
							<div className="flex items-center gap-2">
								<p className="font-semibold text-xl tracking-tight">
									{data?.activity}
								</p>
								<p className="rounded-full bg-sandy-brown-600/15 px-2 py-1 font-medium text-sandy-brown-500 text-xs">
									{data?.sessionDescription}
								</p>
								<p className="rounded-full bg-sandy-brown-600/15 px-2 py-1 font-medium text-sandy-brown-500 text-xs">
									{data?.frequency}
								</p>
							</div>
							<div className="flex items-center gap-4">{}</div>
						</div>
					)}
				</div>
			</div>
			<ChatBox challenge={data} />
		</div>
	);
}
