import { getAssociatedTokenAddressSync } from "@solana/spl-token";
import { PublicKey } from "@solana/web3.js";
import prisma from "../config/prisma";
import { connection } from "../helpers/connection";
import Logger from "../utils/logger";

async function getUserByEmail(email: string) {
	try {
		const user = await prisma.user.findFirst({
			where: {
				email: email,
			},
		});

		if (!user) {
			Logger.error(`User with email ${email} not found`);
		}

		return user;
	} catch (error) {
		Logger.error(`Error occurred while fetching user by email ${email}`);
	}
}

async function getUserByPrivyId(privyId: string) {
	try {
		const user = await prisma.user.findFirst({
			where: {
				privyId: privyId,
			},
		});

		if (!user) {
			Logger.error(`User with privyId ${privyId} not found`);
		}

		return user;
	} catch (error) {
		Logger.error(`Error occurred while fetching user by privyId ${privyId}`);
	}
}

async function checkUsernameAvailability(username: string) {
	try {
		const user = await prisma.user.findUnique({
			where: {
				username: username,
			},
		});

		if (user) {
			Logger.error(`Username ${username} is already taken`);
			return {
				status: false,
				message: "Username is already taken",
			};
		}

		return {
			status: true,
			data: user,
			message: "Username is available",
		};
	} catch (error) {
		Logger.error("Error occurred while checking username availability");
	}
}

async function getUserWalletBalance(
	walletAddress: string,
	USDC_MINT: PublicKey,
) {
	try {
		const tokenAccount = getAssociatedTokenAddressSync(
			USDC_MINT,
			new PublicKey(walletAddress),
		);

		const tokenBalance = await connection.getTokenAccountBalance(tokenAccount);

		return tokenBalance.value.uiAmount;
	} catch (error) {
		Logger.error("Error occurred while fetching user wallet balance");
	}
}

async function getUserByUsername(username: string) {
	try {
		const user = await prisma.user.findFirst({
			where: {
				username: username,
			},
		});

		if (!user) {
			Logger.error(`User with username ${username} not found`);
		}

		return user;
	} catch (error) {
		Logger.error(`Error occurred while fetching user by username ${username}`);
	}
}

async function searchUserByUsername(username: string) {
	try {
		const user = await prisma.user.findMany({
			where: {
				username: {
					contains: username,
				},
			},

			take: 10,
		});

		if (!user) {
			Logger.error(`User with username ${username} not found`);
		}

		return user;
	} catch (error) {
		Logger.error(`Error occurred while fetching user by username ${username}`);
	}
}

export default {
	getUserByEmail,
	getUserByPrivyId,
	checkUsernameAvailability,
	getUserWalletBalance,
	getUserByUsername,
	searchUserByUsername,
};
