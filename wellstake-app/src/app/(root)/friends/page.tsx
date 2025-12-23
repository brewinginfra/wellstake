"use client";
import LoadingCards from "@/components/shared/loading-cards";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { searchUsername } from "@/features/auth/utils/check-username";
import api from "@/lib/api";
import logger from "@/lib/logger";
import type { User } from "@/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { debounce } from "lodash";
import { ArrowLeft, Check, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export default function FriendsPage() {
	const [usernameInput, setUsernameInput] = useState("");
	const [friends, setFriends] = useState<User[]>([]);
	const router = useRouter();
	const queryClient = useQueryClient();

	const { data: friendsData, isLoading } = useQuery({
		queryKey: ["friends"],
		queryFn: async () => {
			const { data } = await api.get("/friend/list");

			return data.data;
		},
	});

	const debouncedUsernameCheck = useCallback(
		debounce(async (username: string) => {
			const friends = await searchUsername(username);

			setFriends(friends);
		}, 1000),
		[],
	);

	useEffect(() => {
		if (usernameInput.trim().length === 0) {
			setFriends([]);
			return;
		}
		debouncedUsernameCheck(usernameInput);

		return () => {
			debouncedUsernameCheck.cancel();
		};
	}, [debouncedUsernameCheck, usernameInput]);

	async function handleAddFriend(id: string) {
		const body = {
			friendId: id,
		};

		const { data } = await api.post("/friend/add", body);

		if (!data.status) {
			console.log(data.message);
			return;
		}

		toast.success("Friend Request Sent!");
	}

	async function handleAcceptFriend(id: string) {
		try {
			const { data } = await api.get(`/friend/accept/${id}`);

			queryClient.invalidateQueries({
				queryKey: ["friends"],
			});
			return data.data;
		} catch (error) {
			logger.error(`Error accepting friend: ${error}`);
		}
	}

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
					<p className="font-semibold text-xl tracking-tight">Your Friends</p>
				</div>
			</div>
			<div className="flex w-full flex-col gap-5">
				<div className="flex h-14 w-full items-center gap-2">
					<Input
						className="h-full flex-1/2"
						placeholder="Enter username"
						value={usernameInput}
						onChange={(e) => setUsernameInput(e.target.value)}
					/>
				</div>
				<div>
					{friends?.map((friend) => (
						<Card
							key={friend.id}
							className="flex w-full flex-row items-center justify-between p-2"
						>
							<div className="flex flex-col gap-2">
								<p className="font-semibold text-lg">{friend.name}</p>
								<p className="font-medium text-sm">@{friend.username}</p>
							</div>
							<Button
								variant="ghost"
								onClick={() => handleAddFriend(friend.id)}
							>
								<Plus className="h-4 w-4" /> Add
							</Button>
						</Card>
					))}
				</div>
				<div className="flex w-full flex-col gap-3">
					{isLoading && <LoadingCards />}
					{!isLoading &&
						friendsData?.map((f: any) => (
							<Card
								key={f.id}
								className="flex w-full flex-row items-center justify-between p-4"
							>
								<div className="flex flex-col gap-2">
									<p className="font-semibold text-lg">{f?.friend?.name}</p>
									<p className="font-medium text-sm">@{f?.friend?.username}</p>
								</div>

								{f.status === "ACCEPTED" && (
									<Button variant="ghost">Remove</Button>
								)}

								{f.status === "PENDING" && (
									<div className="flex items-center gap-2">
										<Button variant="ghost">
											<X />
										</Button>
										<Button
											variant="ghost"
											onClick={() => handleAcceptFriend(f.id)}
										>
											<Check />
										</Button>
									</div>
								)}
							</Card>
						))}
				</div>
			</div>
		</div>
	);
}
