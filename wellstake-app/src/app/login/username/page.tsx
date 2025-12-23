"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckUsername } from "@/features/auth/utils/check-username";
import api from "@/lib/api";
import logger from "@/lib/logger";
import { usePrivy } from "@privy-io/react-auth";
import debounce from "lodash/debounce";
import { redirect } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export default function CreateProfilePage() {
	const [username, setUsername] = useState<string>("");
	const [available, setAvailable] = useState<boolean | null>(null);
	const { authenticated } = usePrivy();

	if (!authenticated) {
		return redirect("/login");
	}

	const debouncedUsernameCheck = useCallback(
		debounce(async (username: string) => {
			const isAvailable = await CheckUsername(username);

			if (!isAvailable) {
				setAvailable(false);
				return;
			}
			setAvailable(true);
			setUsername(username);
		}, 1000),
		[],
	);

	useEffect(() => {
		if (username.trim().length === 0) {
			setAvailable(null);
			return;
		}
		debouncedUsernameCheck(username);

		return () => {
			debouncedUsernameCheck.cancel();
		};
	}, [debouncedUsernameCheck, username]);

	async function handleUsernameUpdate() {
		if (!available) {
			return;
		}

		const { data } = await api.post("/user/profile/update", {
			username,
		});

		if (!data.status) {
			logger.error(`Error updating username: ${data.message}`);
			toast.error(data.message);
		}

		toast.success("Username updated successfully!");
		redirect("/home");
	}

	return (
		<div className="flex h-dvh flex-col justify-between px-4 py-10">
			<div className="flex flex-col gap-4">
				<p className="opacity-25">just one step before you start</p>
				<p className="font-semibold text-4xl text-sandy-brown-50 tracking-tight">
					Enter your username to continue
				</p>
				<Input
					value={username}
					onChange={(e) => setUsername(e.target.value)}
					type="text"
					placeholder="me@email.com"
					className="h-15 rounded-2xl border-0 placeholder:text-xl placeholder:opacity-40 md:text-xl"
				/>
				{available === true && (
					<p className="font-medium text-base text-emerald-500 tracking-tight opacity-80">
						Username available
					</p>
				)}
				{available === false && (
					<p className="font-medium text-base text-sandy-brown-600">
						Username is already taken!
					</p>
				)}
			</div>
			<Button
				className="h-14 rounded-2xl bg-sandy-brown-200 font-semibold text-base tracking-tight"
				onClick={handleUsernameUpdate}
				disabled={!available}
			>
				Continue
			</Button>
		</div>
	);
}
