"use client";

import { Button } from "@/components/ui/button";
import clsx from "clsx";
import { Goal, HomeIcon, PlusIcon, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function BottomNavBar() {
	const path = usePathname();

	return (
		<div className="-translate-x-1/2 fixed bottom-0 left-1/2 mx-auto h-24 w-full max-w-lg px-6 py-4">
			<div className="h-full w-auto rounded-full bg-[hsl(0,0%,14%)]">
				<div className="relative flex h-full min-w-full items-center justify-between gap-2 p-2">
					<Link href={"/home"} className="flex h-full flex-1/4">
						<Button
							className={clsx(
								"flex aspect-square h-full flex-1/4 items-center justify-center rounded-full text-white",
								path === "/home" &&
									"bg-sandy-brown-600 text-primary shadow-sm hover:bg-sandy-brown-600/70",
							)}
							size={"icon"}
							variant={"ghost"}
						>
							<HomeIcon className="h-5 w-5" />
						</Button>
					</Link>
					<Link href={"/profile"} className="flex h-full flex-1/4">
						<Button
							className={clsx(
								"flex aspect-square h-full flex-1/4 items-center justify-center rounded-full text-white",
								path === "/profile" &&
									"bg-sandy-brown-600 text-primary shadow-sm hover:bg-sandy-brown-600/70",
							)}
							size={"icon"}
							variant={"ghost"}
						>
							<User className="h-5 w-5" />
						</Button>
					</Link>
					<Link href={"/bet"} className="flex h-full flex-1/4">
						<Button
							className={clsx(
								"flex aspect-square h-full flex-1/4 items-center justify-center rounded-full text-white",
								path === "/bet" &&
									"bg-sandy-brown-600 text-primary shadow-sm hover:bg-sandy-brown-600/70",
							)}
							size={"icon"}
							variant={"ghost"}
						>
							<Goal className="h-5 w-5" />
						</Button>
					</Link>
					<Link
						href={"/create-challenge"}
						className="h-full flex-1/2 rounded-full "
					>
						<Button className="h-full w-full rounded-full">
							<PlusIcon /> Challenge
						</Button>
					</Link>
				</div>
			</div>
		</div>
	);
}
