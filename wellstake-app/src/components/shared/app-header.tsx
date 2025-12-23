"use client";
import { usePrivy } from "@privy-io/react-auth";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function AppHeader() {
	const { logout } = usePrivy();
	const router = useRouter();
	const handleLogout = async () => {
		await logout();
		router.push("/login");
	};

	return (
		<div className="flex h-20 items-center justify-between py-2">
			<div className="flex items-center gap-2">
				<Image
					src={"/assets/logo.png"}
					alt="Wellstake Logo"
					width={48}
					height={48}
				/>
				<p className="font-bold text-2xl text-sandy-brown-500">Wellstake</p>
			</div>
		</div>
	);
}
