import type { NextFunction, Request, Response } from "express";
import prisma from "../config/prisma";
import Logger from "../utils/logger";

async function createSessionOnChallengeId(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<any> {
	try {
		const { challengeId } = req.params;
		const privyId = req.headers.user;

		if (!challengeId) {
			return res.status(400).json({ message: "Challenge ID not found" });
		}

		if (!privyId) {
			Logger.error("PrivyId not found");
			return res.status(401).json({ message: "User not found" });
		}

		const user = await prisma.user.findFirst({
			where: {
				privyId: privyId as string,
			},
		});

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const challenge = await prisma.challenge.findFirst({
			where: {
				id: challengeId,
			},
			include: {
				participants: true,
				sessions: true,
				creator: true,
			},
		});

		if (!challenge) {
			return res.status(400).json({ message: "Challenge not found" });
		}

		//check if the user is a participant of the challenge
		const participant = challenge.participants.find(
			(participant) => participant.userId === user.id,
		);

		if (!participant) {
			return res.status(401).json({ message: "User not authorized" });
		}

		const session = await prisma.session.create({
			data: {
				challengeId: challenge.id,
				userId: user.id,
				isVerified: false,
			},
		});

		return res.status(200).json({
			status: true,
			message: "Session created successfully!",
			content: session,
		});
	} catch (error) {
		Logger.error(`Something went wrong while creating session: ${error}`);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

export default {
	createSessionOnChallengeId,
};
