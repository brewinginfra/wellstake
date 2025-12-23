import type { Request, Response } from "express";
import friendService from "../services/friend.service";
import userService from "../services/user.service";
import Logger from "../utils/logger";

async function searchUserByUsername(req: Request, res: Response): Promise<any> {
	const { username } = req.params;

	try {
		const user = await userService.searchUserByUsername(username);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const filteredUsers = user?.filter((user) => user.username !== username);

		return res.status(200).json({
			status: true,
			message: "User details retrieved successfully!",
			data: filteredUsers,
		});
	} catch (error) {
		Logger.error(
			`Something went wrong while retrieving user details: ${error}`,
		);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

async function addFriend(req: Request, res: Response): Promise<any> {
	const privyId = req.headers.user;

	if (!privyId) {
		return res.status(401).json({ message: "Invalid token" });
	}

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const friend = await friendService.addFriend(user.id, req.body.friendId);

		return res.status(200).json({
			status: true,
			message: "Friend added successfully!",
			data: friend,
		});
	} catch (error) {
		Logger.error(`Something went wrong while adding friend: ${error}`);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

async function getFriends(req: Request, res: Response): Promise<any> {
	const privyId = req.headers.user;

	if (!privyId) {
		return res.status(401).json({ message: "Invalid token" });
	}

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const friends = await friendService.getFriends(user.id);

		return res.status(200).json({
			status: true,
			message: "Friends retrieved successfully!",
			data: friends,
		});
	} catch (error) {
		Logger.error(`Something went wrong while retrieving friends: ${error}`);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

async function acceptFriendRequest(req: Request, res: Response): Promise<any> {
	const privyId = req.headers.user;
	const friendId = req.params.friendId;

	if (!privyId) {
		return res.status(401).json({ message: "Invalid token" });
	}

	if (!friendId) {
		return res.status(401).json({ message: "Invalid friendId" });
	}

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const friend = await friendService.acceptFriendRequest(friendId);

		return res.status(200).json({
			status: true,
			message: "Friend request accepted successfully!",
			data: friend,
		});
	} catch (error) {
		Logger.error(
			`Something went wrong while accepting friend request: ${error}`,
		);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

export default {
	searchUserByUsername,
	addFriend,
	getFriends,
	acceptFriendRequest,
};
