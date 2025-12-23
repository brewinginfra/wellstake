import AppHeader from "@/components/shared/app-header";
import BottomNavBar from "@/components/shared/floating-bottom-bar";
import AuthWrapper from "@/features/auth/components/auth-wrapper";

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<div className="relative min-h-screen w-full px-4">
			<AppHeader />
			<AuthWrapper>{children}</AuthWrapper>
			<BottomNavBar />
		</div>
	);
}
