"use client";

import { Button } from "@/components/ui/button";
import { createUser } from "@/features/auth/utils/create-user";
import { useLoginWithOAuth } from "@privy-io/react-auth";
import Image from "next/image";
import { redirect } from "next/navigation";
import { toast } from "sonner";

export default function page() {
	const { initOAuth } = useLoginWithOAuth({
		onComplete: async ({ user }) => {
			toast.success("Login successful, redirecting...");
			const data = await createUser({
				email: user.google?.email || "",
				name: user.google?.name || "",
			});

			if (!data.isProfileComplete) {
				redirect("/login/username");
			}

			redirect("/home");
		},
	});

	const handleGoogleLogin = async () => {
		await initOAuth({
			provider: "google",
		});
		toast.loading("Logging you in...");
	};

	return (
		<div className="flex min-h-dvh flex-col items-center justify-between gap-10 px-4 py-10">
			<div className="flex flex-col items-center py-10">
				<Image
					src={"/assets/logo.png"}
					alt="Wellstake Logo"
					width={200}
					height={200}
				/>
				<p className="font-bold text-2xl tracking-tighter">wellstake</p>
			</div>

			<div className="flex w-full flex-col items-center justify-center gap-10">
				<div className="w-full">
					<p className="font-semibold text-5xl tracking-tight ">
						Bet on Your
						<br /> Better Self !
					</p>
				</div>

				<Button
					className="h-14 w-full rounded-2xl bg-sandy-brown-50 font-semibold text-background text-base tracking-tight"
					onClick={() => handleGoogleLogin()}
				>
					<Image
						src={"/assets/icons/google.svg"}
						alt="Google"
						width={24}
						height={24}
					/>
					Continue with Google
				</Button>
			</div>
		</div>
	);
}
