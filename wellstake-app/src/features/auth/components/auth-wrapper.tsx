"use client";

import { usePrivy } from "@privy-io/react-auth";
import { redirect } from "next/navigation";

export default function AuthWrapper({ children }: any) {
	const { authenticated, ready } = usePrivy();

	if (!authenticated && ready) {
		redirect("/");
	}

	return <>{children}</>;
}
