import prisma from "../config/prisma";
import Logger from "../utils/logger";

async function sendMessage(
	userId: string,
	message: string,
	challengeId: string,
	url?: string,
) {
	try {
		const newMessage = await prisma.message.create({
			data: {
				userId: userId,
				message: message,
				challengeId,
				type: url ? "image" : "text",
				url: url || "",
			},
		});

		return newMessage;
	} catch (error) {
		Logger.error(`Error occurred while sending message: ${error}`);
	}
}

async function getMessages(userId: string, challengeId: string) {
	try {
		const messages = await prisma.message.findMany({
			where: {
				challengeId: challengeId,
			},
			include: {
				user: true,
			},
			orderBy: {
				createdAt: "asc",
			},
		});

		return messages;
	} catch (error) {
		Logger.error(`Error occurred while fetching messages: ${error}`);
		throw error;
	}
}

export default {
	sendMessage,
	getMessages,
};
