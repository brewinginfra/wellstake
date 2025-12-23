import prisma from "../config/prisma";
import Logger from "../utils/logger";

async function addFriend(userId: string, friendId: string) {
	try {
		const friend = await prisma.friend.create({
			data: {
				userId: userId,
				friendId: friendId,
			},
		});

		return friend;
	} catch (error) {
		Logger.error(`Error occurred while adding friend: ${error}`);
	}
}

async function getFriends(userId: string) {
	try {
		const friends = await prisma.friend.findMany({
			where: {
				OR: [{ userId: userId }, { friendId: userId }],
			},
			orderBy: {
				status: "asc",
			},
			include: {
				user: true,
				friend: true,
			},
		});

		const actualFriends = friends.map((f) =>
			f.userId === userId
				? { status: f.status, id: f.id, friend: f.friend }
				: {
						status: f.status,
						id: f.id,
						friend: f.user,
					},
		);

		return actualFriends;
	} catch (error) {
		Logger.error(`Error occurred while fetching friends: ${error}`);
		throw error;
	}
}

async function acceptFriendRequest(friendId: string) {
	try {
		const friend = await prisma.friend.update({
			where: {
				id: friendId,
			},
			data: {
				status: "ACCEPTED",
			},
		});

		return friend;
	} catch (error) {
		Logger.error(`Error occurred while accepting friend request: ${error}`);
	}
}

export default {
	addFriend,
	getFriends,
	acceptFriendRequest,
};
