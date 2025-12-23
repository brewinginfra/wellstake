import type { Request, Response } from "express";
import prisma from "../config/prisma";
import challengeService from "../services/challenge.service";
import messageService from "../services/message.service";
import userService from "../services/user.service";
import Logger from "../utils/logger";

async function sendMessage(req: Request, res: Response): Promise<any> {
	const { message, challengeId, url } = req.body;

	const privyId = req.headers.user;

	if (!privyId) {
		Logger.error("Invalid token");
		return res.status(401).json({ message: "Invalid token" });
	}

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			Logger.error(`User with id ${privyId} not found`);
			return res.status(401).json({ message: "User not found" });
		}

		const newMessage = await messageService.sendMessage(
			user.id,
			message,
			challengeId,
			url,
		);

		return res.status(200).json({
			status: true,
			message: "Message sent successfully!",
			data: newMessage,
		});
	} catch (error) {
		Logger.error(`Something went wrong while sending message: ${error}`);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

async function getMessages(req: Request, res: Response): Promise<any> {
	const { challengeId } = req.params;

	const privyId = req.headers.user;

	if (!privyId) {
		Logger.error("Invalid token");
		return res.status(401).json({ message: "Invalid token" });
	}

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			Logger.error(`User with id ${privyId} not found`);
			return res.status(401).json({ message: "User not found" });
		}

		const challenge = await challengeService.getChallengeById(challengeId);

		if (!challenge) {
			Logger.error(`Challenge with id ${challengeId} not found`);
			return res.status(401).json({ message: "Challenge not found" });
		}

		const isParticipant = challenge.participants.find(
			(participant) => participant.userId === user.id,
		);

		if (!isParticipant) {
			Logger.error(
				`User with id ${user.id} is not a participant of the challenge with id ${challengeId}`,
			);
			return res.status(401).json({ message: "User not authorized" });
		}

		const messages = await messageService.getMessages(user.id, challengeId);

		return res.status(200).json({
			status: true,
			message: "Messages retrieved successfully!",
			data: messages,
		});
	} catch (error) {
		Logger.error(`Something went wrong while retrieving messages: ${error}`);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

export default {
	sendMessage,
	getMessages,
};
