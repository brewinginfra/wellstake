import prisma from "../config/prisma";
import Logger from "../utils/logger";

async function getChallengeById(id: string) {
	try {
		const challenge = await prisma.challenge.findUnique({
			where: {
				id: id,
			},
			include: {
				participants: {
					include: {
						user: true,
					},
				},
			},
		});
		return challenge;
	} catch (error) {
		Logger.error(`Error occurred while fetching challenge: ${error}`);
		throw error;
	}
}

export default {
	getChallengeById,
};
