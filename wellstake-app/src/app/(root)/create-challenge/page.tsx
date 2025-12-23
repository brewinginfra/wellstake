"use client";

import { ConfettiFireworks } from "@/features/challenge/components/challenge-confetti";
import CreateChallenge from "@/features/challenge/components/create-challenge";
import { useState } from "react";

export default function CreateChallengePage() {
	const [challengeCreated, setChallengeCreated] = useState(false);

	return (
		<div className="min-h-dvh ">
			{/* Header */}
			{challengeCreated && <ConfettiFireworks />}
			{!challengeCreated && (
				<CreateChallenge setChallengeCreated={setChallengeCreated} />
			)}
		</div>
	);
}
