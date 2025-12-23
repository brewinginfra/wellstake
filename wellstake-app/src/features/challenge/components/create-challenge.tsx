import type React from "react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { prepareSponsoredTransaction } from "@/features/wallet/utils/createSponsoredTx";
import { createUSDCTransferInstructions } from "@/features/wallet/utils/createTransferInstruction";
import api from "@/lib/api";
import logger from "@/lib/logger";
import { cn } from "@/lib/utils";
import { useUser } from "@/store/user";
import {
	faBed,
	faDumbbell,
	faPersonRunning,
	faPersonWalking,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useSolanaWallets } from "@privy-io/react-auth";
import { PublicKey } from "@solana/web3.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarIcon, Loader2, User2, UsersIcon } from "lucide-react";
import { toast } from "sonner";

export default function CreateChallenge({
	setChallengeCreated,
}: {
	setChallengeCreated: React.Dispatch<React.SetStateAction<boolean>>;
}) {
	const { user, refetchUser } = useUser();
	const [challengeType, setChallengeType] = useState<
		"INDIVIDUAL" | "GROUP" | null
	>("INDIVIDUAL");
	const [activityType, setActivityType] = useState<
		"WALKING" | "RUNNING" | "WORKOUT" | "SLEEP" | null
	>(null);
	const [frequency, setFrequency] = useState<
		"DAILY" | "WEEKLY" | "MONTHLY" | null
	>("DAILY");
	const [form, setForm] = useState({
		sessionDescription: "",
		stakeAmount: "",
		startDate: new Date(),
		endDate: new Date(),
		friendIds: [] as string[],
	});
	const [calendarOpen, setCalendarOpen] = useState({
		start: false,
		end: false,
	});

	const [isCreating, setisCreating] = useState(false);

	const queryClient = useQueryClient();

	const { wallets, ready } = useSolanaWallets();
	const embeddedWallet = wallets.find(
		(wallet) => wallet.walletClientType === "privy",
	);

	async function handleCreateChallenge() {
		const body = {
			type: challengeType,
			activity: activityType,
			frequency: frequency,
			sessionDescription: form.sessionDescription,
			stakeAmount: form.stakeAmount,
			startDate: form.startDate,
			endDate: form.endDate,
			friendIds: form.friendIds,
		};

		if (
			// biome-ignore lint/complexity/useSimplifiedLogicExpression: <explanation>
			!(body.startDate && body.endDate) ||
			!body.type ||
			!body.activity ||
			!body.frequency ||
			!body.sessionDescription ||
			!body.stakeAmount
		) {
			toast.info("Please fill all the required fields");
			return;
		}

		if (body.type === "GROUP" && !body.friendIds.length) {
			toast.error("Please select at least one friend");
			return;
		}

		if (Number(body.stakeAmount) === 0) {
			toast.error("Stake amount cannot be 0");
			return;
		}

		if (Number(body.stakeAmount) > user?.balance) {
			toast.error("Stake amount is greater than your balance");
			return;
		}

		try {
			setisCreating(true);
			const res = await api.post("/challenge", body);

			if (!res.data.status) {
				return toast.error(res.data.message);
			}

			const instruction = await createUSDCTransferInstructions({
				sender: new PublicKey(user.walletAddress),
				receiver: new PublicKey("D31noenMfvDaMtZK3tRAhxzXTkET77R9ihb7QNxnytQV"),
				amount: Number(body.stakeAmount),
				payer: new PublicKey("D31noenMfvDaMtZK3tRAhxzXTkET77R9ihb7QNxnytQV"),
			});

			const txId = await prepareSponsoredTransaction(
				[...instruction],
				"D31noenMfvDaMtZK3tRAhxzXTkET77R9ihb7QNxnytQV",
				embeddedWallet,
			);

			const transation = res.data.content.transaction;

			const updatedTx = await api.post(`/transaction/${transation.id}/update`, {
				txId,
			});

			toast.success("Your challenge has been created successfully!");
			setForm({
				sessionDescription: "",
				stakeAmount: "",
				startDate: new Date(),
				endDate: new Date(),
				friendIds: [],
			});
			setActivityType(null);
			setFrequency(null);
			setChallengeType(null);
			setChallengeCreated(true);

			queryClient.invalidateQueries({
				queryKey: ["challenges"],
			});
			refetchUser();
		} catch (error) {
			logger.error(`Error creating challenge: ${error}`);
		} finally {
			setisCreating(false);
		}
	}

	const ACTIVITIES = [
		{
			label: "Running",
			value: "RUNNING",
			icon: <FontAwesomeIcon icon={faPersonRunning} />,
		},
		{
			label: "Walking",
			value: "WALKING",
			icon: <FontAwesomeIcon icon={faPersonWalking} />,
		},
		{
			label: "Workout",
			value: "WORKOUT",
			icon: <FontAwesomeIcon icon={faDumbbell} />,
		},
		{
			label: "Sleep",
			value: "SLEEP",
			icon: <FontAwesomeIcon icon={faBed} />,
		},
	];

	const { data: friendsData } = useQuery({
		queryKey: ["friends"],
		queryFn: async () => {
			const { data } = await api.get("/friend/list");

			return data.data;
		},
	});

	const friendOptions = friendsData?.map((f: any) => ({
		label: f.friend.username,
		value: f.friend.id,
	}));

	return (
		<>
			<div className="container mx-auto flex items-center gap-5 px-4 py-5">
				<h1 className="font-bold text-2xl text-white tracking-tighter">
					Create new challenge
				</h1>
			</div>

			{/* Content */}
			<div className="container mx-auto pb-20">
				<div className="mx-auto max-w-3xl space-y-3 px-2">
					{/* Challenge Type */}
					<Card>
						<CardHeader className="">
							<CardDescription className="font-medium text-neutral-400 text-sm uppercase tracking-wide">
								Challenge Type
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="grid grid-cols-2 gap-4">
								<Button
									variant={
										challengeType === "INDIVIDUAL" ? "default" : "outline"
									}
									className={cn(
										"h-16 ",
										challengeType === "INDIVIDUAL"
											? "border-2 border-orange-500 bg-orange-100 text-orange-700 hover:bg-orange-200"
											: "",
									)}
									onClick={() => setChallengeType("INDIVIDUAL")}
								>
									<User2 className="mr-2 h-5 w-5" />

									<span>Solo</span>
								</Button>
								<Button
									variant={challengeType === "GROUP" ? "default" : "outline"}
									className={cn(
										"h-16",
										challengeType === "GROUP"
											? "border-2 border-orange-500 bg-orange-100 text-orange-700 hover:bg-orange-200"
											: "",
									)}
									onClick={() => setChallengeType("GROUP")}
								>
									<UsersIcon className="mr-2 h-5 w-5" />
									<span>Group</span>
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Activity Type */}
					<Card>
						<CardHeader className="">
							<CardDescription className="font-medium text-neutral-400 text-sm uppercase tracking-wide">
								Select your activity
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="grid grid-cols-4 gap-4">
								{ACTIVITIES.map((a) => {
									return (
										<Button
											variant={activityType === a.value ? "default" : "outline"}
											className={cn(
												"flex h-full flex-col border-2 py-4",
												activityType === a.value
													? "border-2 border-orange-500 bg-orange-100 text-orange-700 hover:bg-orange-200"
													: "",
											)}
											key={a.label}
											onClick={() => setActivityType(a.value as any)}
										>
											{a.icon}
											<span className="text-sm">{a.label}</span>
										</Button>
									);
								})}
							</div>
						</CardContent>
					</Card>

					{/* Frequency */}
					<Card>
						<CardHeader className="">
							<CardDescription className="font-medium text-neutral-400 text-sm uppercase tracking-wide">
								Frequency of your activity
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="grid grid-cols-3 gap-4">
								<Button
									variant={frequency === "DAILY" ? "default" : "outline"}
									className={cn(
										frequency === "DAILY"
											? "border-2 border-orange-500 bg-orange-100 text-orange-700 hover:bg-orange-200"
											: "",
									)}
									onClick={() => setFrequency("DAILY")}
								>
									Daily
								</Button>
								<Button
									variant={frequency === "WEEKLY" ? "default" : "outline"}
									className={cn(
										frequency === "WEEKLY"
											? "border-2 border-orange-500 bg-orange-100 text-orange-700 hover:bg-orange-200"
											: "",
									)}
									onClick={() => setFrequency("WEEKLY")}
								>
									Weekly
								</Button>
								<Button
									variant={frequency === "MONTHLY" ? "default" : "outline"}
									className={cn(
										frequency === "MONTHLY"
											? "border-2 border-orange-500 bg-orange-100 text-orange-700 hover:bg-orange-200"
											: "",
									)}
									onClick={() => setFrequency("MONTHLY")}
								>
									Monthly
								</Button>
							</div>
						</CardContent>
					</Card>

					{challengeType === "GROUP" && (
						<Card>
							<CardHeader className="">
								<CardDescription className="font-medium text-neutral-400 text-sm uppercase tracking-wide">
									Add your friends
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="space-y-2">
									<MultiSelect
										options={friendOptions}
										onChange={(e) =>
											setForm({
												...form,
												friendIds: e.map((f) => f.value),
											})
										}
									/>
								</div>
							</CardContent>
						</Card>
					)}

					{/* Additional Details */}
					<Card>
						<CardHeader className="">
							<CardDescription className="font-medium text-neutral-400 text-sm uppercase tracking-wide">
								Additional Details
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<label
									className="font-medium text-neutral-700"
									htmlFor="sessions"
								>
									Sessions per{" "}
									{frequency === "DAILY"
										? "day"
										: frequency === "WEEKLY"
											? "week"
											: "month"}
								</label>
								<Input
									placeholder="eg 5KM, 10 sets, 8 Hrs"
									value={form.sessionDescription}
									onChange={(e) =>
										setForm({ ...form, sessionDescription: e.target.value })
									}
									type="text"
								/>
							</div>

							<div className=" relative space-y-2">
								<label
									className="font-medium text-neutral-700"
									htmlFor="stakeAmount"
								>
									Stake Amount
								</label>
								<Badge className="absolute top-0 right-0 bg-sandy-brown-500/20 py-0 text-sandy-brown-500">
									{user?.balance} USDC
								</Badge>
								<Input
									placeholder="Enter your stake amount"
									value={form.stakeAmount}
									onChange={(e) =>
										setForm({ ...form, stakeAmount: e.target.value })
									}
									type="number"
								/>
							</div>

							<div className="space-y-2">
								<label
									className="font-medium text-neutral-700"
									htmlFor="startDate"
								>
									Start Date
								</label>
								<Popover
									open={calendarOpen.start}
									onOpenChange={(open) =>
										setCalendarOpen({ ...calendarOpen, start: open })
									}
								>
									<PopoverTrigger asChild>
										<Button
											variant="outline"
											className="h-12 w-full justify-start text-left font-normal"
										>
											<CalendarIcon className="mr-2 h-4 w-4" />
											{format(form.startDate, "PPP")}
										</Button>
									</PopoverTrigger>
									<PopoverContent className="w-auto p-0">
										<Calendar
											mode="single"
											selected={form.startDate}
											onSelect={(date) => {
												if (date) {
													setForm({ ...form, startDate: date });
													setCalendarOpen({ ...calendarOpen, start: false });
												}
											}}
											initialFocus
										/>
									</PopoverContent>
								</Popover>
							</div>

							<div className="space-y-2">
								<label
									className="font-medium text-neutral-700"
									htmlFor="endDate"
								>
									End Date
								</label>
								<Popover
									open={calendarOpen.end}
									onOpenChange={(open) =>
										setCalendarOpen({ ...calendarOpen, end: open })
									}
								>
									<PopoverTrigger asChild>
										<Button
											variant="outline"
											className="h-12 w-full justify-start text-left font-normal"
										>
											<CalendarIcon className="mr-2 h-4 w-4" />
											{format(form.endDate, "PPP")}
										</Button>
									</PopoverTrigger>
									<PopoverContent className="w-auto p-0">
										<Calendar
											mode="single"
											selected={form.endDate}
											onSelect={(date) => {
												if (date) {
													setForm({ ...form, endDate: date });
													setCalendarOpen({ ...calendarOpen, end: false });
												}
											}}
											disabled={(date) => date < form.startDate}
											initialFocus
										/>
									</PopoverContent>
								</Popover>
							</div>
						</CardContent>
					</Card>

					{/* Create Challenge Button */}
					<Button
						className="mt-3 mb-5 h-14 w-full bg-orange-500 text-lg hover:bg-orange-600 "
						onClick={handleCreateChallenge}
						disabled={!ready || isCreating}
					>
						{isCreating ? (
							<>
								<Loader2 className="h-5 w-5 animate-spin" />
								Creating...
							</>
						) : (
							"Create Challenge"
						)}
					</Button>
				</div>
			</div>
		</>
	);
}
