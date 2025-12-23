"use client";

import { PrivyProvider } from "@privy-io/react-auth";
import QueryProvider from "./query-provider";

export default function Providers({ children }: { children: React.ReactNode }) {
	return (
		<QueryProvider>
			<PrivyProvider
				appId={process.env.NEXT_PUBLIC_PRIVY_APP_ID!}
				clientId={process.env.NEXT_PUBLIC_PRIVY_CLIENT_ID!}
				config={{
					// Create embedded wallets for users who don't have a wallet
					embeddedWallets: {
						solana: {
							createOnLogin: "users-without-wallets",
						},
					},
					solanaClusters: [
						{
							name: "devnet",
							rpcUrl: "https://api.devnet.solana.com	",
						},
					],
				}}
			>
				{children}
			</PrivyProvider>
		</QueryProvider>
	);
}
