import Providers from "@/components/providers/providers";
import { ThemeProvider } from "@/components/providers/theme";
import { Toaster } from "@/components/ui/sonner";
import { config } from "@fortawesome/fontawesome-svg-core";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "./api/uploadthing/core";
import "./globals.css";
config.autoAddCss = false;

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "Wellstake",
	description: "Bet on Your Better Self !",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body
				className={`${geistSans.className} ${geistMono.variable} antialiased`}
			>
				<Providers>
					<ThemeProvider
						attribute={"class"}
						enableSystem={false}
						defaultTheme="dark"
					>
						<main className="relative mx-auto min-h-dvh max-w-lg">
							<NextSSRPlugin
								/**
								 * The `extractRouterConfig` will extract **only** the route configs
								 * from the router to prevent additional information from being
								 * leaked to the client. The data passed to the client is the same
								 * as if you were to fetch `/api/uploadthing` directly.
								 */
								routerConfig={extractRouterConfig(ourFileRouter)}
							/>
							{children}
							<Toaster richColors position="top-center" closeButton />
						</main>
					</ThemeProvider>
				</Providers>
			</body>
		</html>
	);
}
