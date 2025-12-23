import type { NextFunction, Request, Response } from "express";
import prisma from "../config/prisma";
import privy from "../config/privy";
import userService from "../services/user.service";
import Logger from "../utils/logger";

const login = async (
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<any> => {
	try {
		const privyToken = req.headers.authorization?.split(" ")[1];

		const email = req.body.email;
		const name = req.body.name;

		if (!email || !name) {
			return res.status(400).json({ message: "Invalid body", status: false });
		}

		if (!privyToken) {
			return res.status(401).json({ message: "No token provided" });
		}

		try {
			const verifiedClaims = await privy.verifyAuthToken(privyToken);

			if (!verifiedClaims) {
				return res.status(401).json({ message: "Invalid token" });
			}

			const userExists = await userService.getUserByEmail(email);

			if (userExists) {
				return res.status(200).json({
					message: "Login successful!",
					status: true,
					token: privyToken,
					data: userExists,
				});
			}

			const { wallet } = await privy.createWallets({
				createSolanaWallet: true,
				userId: verifiedClaims.userId,
			});

			const newUser = await prisma.user.create({
				data: {
					email: email,
					name: name,
					privyId: verifiedClaims.userId,
					walletAddress: wallet?.address,
				},
			});

			return res.status(200).json({
				message: "Login successful!",
				status: true,
				token: privyToken,
				data: newUser,
			});
		} catch (error) {
			Logger.error(`Something went wrong while logging in: ${error}`);
		}
	} catch (error) {
		next(error);
	}
};

export default {
	login,
};
