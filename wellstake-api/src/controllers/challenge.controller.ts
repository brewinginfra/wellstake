import type { Request, Response } from "express";
import prisma from "../config/prisma";
import challengeService from "../services/challenge.service";
import Logger from "../utils/logger";

async function createChallenge(req: Request, res: Response): Promise<any> {
	const {
		type,
		activity,
		frequency,
		sessionDescription,
		stakeAmount,
		startDate,
		endDate,
		friendIds,
	} = req.body;

	const privyId = req.headers.user as string;

	if (!privyId) {
		return res.status(401).json({ message: "User not found" });
	}

	if (!type || !activity || !frequency || !sessionDescription || !stakeAmount) {
		return res.status(400).json({ message: "Invalid body" });
	}

	try {
		const user = await prisma.user.findFirst({
			where: {
				privyId: privyId as string,
			},
		});

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		//check if the user has already created a challenge, user can only create one active at a time
		const hasCreatedChallenge = await prisma.challenge.findFirst({
			where: {
				AND: [{ creatorId: user.id }, { status: "ACTIVE" }],
			},
		});

		if (hasCreatedChallenge) {
			return res.status(200).json({
				status: false,
				message:
					"You have already created a challenge, please wait until it is completed",
			});
		}

		const result = await prisma.$transaction(async (tx) => {
			const challenge = await tx.challenge.create({
				data: {
					activity,
					type,
					totalSessions: 0,
					frequency,
					sessionDescription,
					stakeAmount: Number(stakeAmount),
					startDate,
					endDate,
					creatorId: user?.id,
					status: "ACTIVE",
				},
			});

			const transaction = await tx.transaction.create({
				data: {
					userId: user.id,
					amount: Number(stakeAmount),
					type: "CHALLENGE_STAKE",
					status: "PENDING",
					description: "Challenge stake transaction",
					challengeId: challenge.id,
					processedAt: new Date(),
				},
			});

			const updatedUser = await tx.user.update({
				where: {
					id: user.id,
				},
				data: {
					balance: {
						decrement: Number(stakeAmount),
					},
				},
			});

			let participants: any = [];

			// Add the creator as a participant
			const creatorParticipant = await tx.participant.create({
				data: {
					challengeId: challenge.id,
					userId: user.id,
					amountStaked: Number(stakeAmount),
					currentStake: Number(stakeAmount),
					sessionsCompleted: 0,
					status: "ACTIVE",
				},
			});

			// Add friends as participants
			if (friendIds && friendIds.length > 0) {
				const friendParticipants = friendIds.map((f: any) => ({
					challengeId: challenge.id,
					userId: f,
					amountStaked: 0,
					currentStake: 0,
					sessionsCompleted: 0,
					status: "PENDING",
				}));

				await tx.participant.createMany({
					data: friendParticipants,
					skipDuplicates: true,
				});

				participants = [creatorParticipant, ...friendParticipants];
			}

			return { challenge, updatedUser, transaction, participants };
		});

		return res.status(200).json({
			status: true,
			message: "Challenge created successfully!",
			content: {
				challenge: result.challenge,
				participant: result.participants,
				transaction: result.transaction,
				user: result.updatedUser,
			},
		});
	} catch (error) {
		Logger.error(`Something went wrong while creating challenge: ${error}`);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

async function getAllChallenges(req: Request, res: Response): Promise<any> {
	try {
		const user = await prisma.user.findFirst({
			where: {
				privyId: req.headers.user as string,
			},
		});

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const challenges = await prisma.challenge.findMany({
			where: {
				participants: {
					some: {
						userId: user.id,
					},
				},
			},
			include: {
				participants: true,
				sessions: true,
				creator: true,
			},
		});

		return res.status(200).json({
			status: true,
			message: "Challenges retrieved successfully!",
			data: challenges,
		});
	} catch (error) {
		Logger.error(`Something went wrong while retrieving challenges: ${error}`);
		res.json({ status: false, message: "Something went wrong" });
	}
}

async function getChallengeById(req: Request, res: Response): Promise<any> {
	try {
		const challenge = await challengeService.getChallengeById(req.params.id);

		if (!challenge) {
			Logger.error(`Challenge with id ${req.params.id} not found`);
			return res.json({
				status: false,
				message: "Challenge not found",
			});
		}

		return res.json({
			status: true,
			message: "Challenge retrieved successfully!",
			content: challenge,
		});
	} catch (error) {
		Logger.error(`Something went wrong while retrieving challenge: ${error}`);
		res.json({ status: false, message: "Something went wrong" });
	}
}

async function joinChallenge(req: Request, res: Response): Promise<any> {
	try {
		const challenge = await prisma.challenge.findUnique({
			where: {
				id: req.params.id,
			},
		});

		if (!challenge) {
			Logger.error(`Challenge with id ${req.params.id} not found`);
			return res.json({
				status: false,
				message: "Challenge not found",
			});
		}

		const user = await prisma.user.findFirst({
			where: {
				privyId: req.headers.user as string,
			},
		});

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const participant = await prisma.participant.findFirst({
			where: {
				AND: [
					{ challengeId: challenge.id },
					{ userId: user.id },
					{ status: "ACTIVE" },
				],
			},
		});

		if (participant) {
			return res.status(200).json({
				status: false,
				message: "You have already joined this challenge",
			});
		}

		const result = await prisma.$transaction(async (tx) => {
			const participant = await tx.participant.update({
				where: {
					challengeId_userId: {
						challengeId: challenge.id,
						userId: user.id,
					},

					status: "PENDING",
				},
				data: {
					status: "ACTIVE",
					amountStaked: challenge.stakeAmount,
					currentStake: challenge.stakeAmount,
				},
			});

			const transaction = await tx.transaction.create({
				data: {
					userId: user.id,
					amount: challenge.stakeAmount,
					type: "CHALLENGE_STAKE",
					status: "PROCESSED",
					description: "Challenge stake transaction",
					challengeId: challenge.id,
					processedAt: new Date(),
				},
			});

			const updatedUser = await tx.user.update({
				where: {
					id: user.id,
				},
				data: {
					balance: {
						decrement: challenge.stakeAmount,
					},
				},
			});

			return { participant, transaction, updatedUser };
		});

		return res.status(200).json({
			status: true,
			message: "Challenge joined successfully!",
			content: {
				participant: result.participant,
				transaction: result.transaction,
				user: result.updatedUser,
			},
		});
	} catch (error) {
		Logger.error(`Something went wrong while joining challenge: ${error}`);
		res.json({ status: false, message: "Something went wrong" });
	}
}

export default {
	createChallenge,
	getAllChallenges,
	getChallengeById,
	joinChallenge,
};
