import type { NextFunction, Request, Response } from "express";
import privy from "../config/privy";
import Logger from "../utils/logger";

export const isAuth = async (
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<any> => {
	try {
		const authHeader = req.headers.authorization;

		if (!authHeader) {
			Logger.error("Authorization header not found");
			return res
				.status(401)
				.json({ message: "Authorization header not found" });
		}

		const privyToken = authHeader.split(" ")[1];

		if (!privyToken) {
			Logger.error("Privy token not found");
			return res.status(401).json({ message: "Privy token not found" });
		}

		const verifiedClaims = await privy.verifyAuthToken(privyToken);

		if (!verifiedClaims) {
			Logger.error("Invalid token");
			return res.status(401).json({ message: "Invalid token" });
		}

		req.headers.user = verifiedClaims.userId;

		next();
	} catch (error: any) {
		Logger.error(`Something went wrong while checking auth: ${error.message}`);
		return res
			.status(401)
			.json({ message: "Something went wrong", error: error?.message });
	}
};
