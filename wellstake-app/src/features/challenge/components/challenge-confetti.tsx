"use client";

import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";
import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export function ConfettiFireworks() {
	const handleClick = () => {
		const duration = 10 * 1000;
		const animationEnd = Date.now() + duration;
		const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

		const randomInRange = (min: number, max: number) =>
			Math.random() * (max - min) + min;

		const interval = window.setInterval(() => {
			const timeLeft = animationEnd - Date.now();

			if (timeLeft <= 0) {
				return clearInterval(interval);
			}

			const particleCount = 50 * (timeLeft / duration);
			confetti({
				...defaults,
				particleCount,
				origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
			});
			confetti({
				...defaults,
				particleCount,
				origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
			});
		}, 250);
	};

	useEffect(() => {
		handleClick();
	}, []);

	return (
		<div className="relative flex min-h-dvh w-full flex-col items-center justify-center gap-8 rounded-4xl bg-linear-180 from-sandy-brown-700/30 to-transparent">
			<Image
				src={"/assets/memecoins.png"}
				alt="Memecoins"
				width={200}
				height={200}
				className="absolute top-0 left-0 w-full scale-80"
			/>
			<Star className="h-24 w-24 animate-bounce text-sandy-brown-500" />
			<h1 className="text-balance text-center font-medium text-4xl leading-tight tracking-tighter">
				Get surprise memecoin rewards after completing each session
			</h1>
			<Link href={"/home"}>
				<Button className="bg-sandy-brown-500/20 text-sandy-brown-500">
					Back home
				</Button>
			</Link>
		</div>
	);
}
