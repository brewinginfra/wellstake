import { PublicKey } from "@solana/web3.js";
import type { NextFunction, Request, Response } from "express";
import prisma from "../config/prisma";
import userService from "../services/user.service";
import Logger from "../utils/logger";

async function checkUsernameAvailability(
	req: Request,
	res: Response,
): Promise<any> {
	const username = req.params.username;

	try {
		const isAvailable = await userService.checkUsernameAvailability(username);

		return res.status(200).json({
			status: isAvailable?.status,
			data: isAvailable?.data,
			message: isAvailable?.message,
		});
	} catch (error) {
		Logger.error(
			`Something went wrong while checking username availability: ${error}`,
		);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

async function updateUserProfile(req: Request, res: Response): Promise<any> {
	const { name, walletAddress, email, username } = req.body;

	const privyId = req.headers.user;

	if (!privyId) {
		return res.status(401).json({ message: "Invalid token" });
	}

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const updatedUser = await prisma.user.update({
			where: {
				id: user.id,
			},
			data: {
				name: name !== undefined ? name : user.name,
				walletAddress:
					walletAddress !== undefined ? walletAddress : user.walletAddress,

				email: email !== undefined ? email : user.email,
				username: username !== undefined ? username : user.username,
				isProfileComplete: true,
			},
		});

		return res.status(200).json({
			status: true,
			message: "User profile updated successfully!",
			data: updatedUser,
		});
	} catch (error) {
		Logger.error(`Something went wrong while updating user profile: ${error}`);
		return res.status(500).json({
			status: false,
			message: "Something went wrong while updating user profile",
		});
	}
}

async function getUserDetails(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<any> {
	const privyId = req.headers.user;

	if (!privyId) {
		return res.status(401).json({ message: "Invalid token" });
	}

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		return res.status(200).json({
			status: true,
			message: "User details retrieved successfully!",
			data: user,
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

async function getUserWalletBalance(req: Request, res: Response): Promise<any> {
	const privyId = req.headers.user;

	if (!privyId) {
		return res.status(401).json({ message: "Invalid token" });
	}

	const USDC_MINT = new PublicKey(
		"4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
	);

	try {
		const user = await userService.getUserByPrivyId(privyId as string);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		const balance = await userService.getUserWalletBalance(
			user.walletAddress,
			USDC_MINT,
		);

		if (balance !== user.balance) {
			await prisma.user.update({
				where: {
					id: user.id,
				},
				data: {
					balance: balance ?? 0,
				},
			});
		}

		return res.status(200).json({
			status: true,
			message: "User wallet balance retrieved successfully!",
			content: {
				balance,
			},
		});
	} catch (error) {
		Logger.error(
			`Something went wrong while retrieving user wallet balance: ${error}`,
		);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

async function getUserByUsername(req: Request, res: Response): Promise<any> {
	const { username } = req.params;

	try {
		const user = await userService.getUserByUsername(username);

		if (!user) {
			return res.status(401).json({ message: "User not found" });
		}

		return res.status(200).json({
			status: true,
			message: "User details retrieved successfully!",
			data: user,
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

export default {
	checkUsernameAvailability,
	updateUserProfile,
	getUserDetails,
	getUserWalletBalance,
	getUserByUsername,
};
