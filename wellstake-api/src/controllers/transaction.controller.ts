import type { Request, Response } from "express";
import prisma from "../config/prisma";
import Logger from "../utils/logger";

async function updateTransactionStatus(
	req: Request,
	res: Response,
): Promise<any> {
	const { txId } = req.body;
	const transactionId = req.params.transactionId;

	if (!transactionId) {
		Logger.error("Transaction id not found");
		return res.status(400).json({ message: "Transaction id not found" });
	}

	try {
		const transaction = await prisma.transaction.update({
			where: {
				id: transactionId,
			},
			data: {
				txId: txId,
				status: "PROCESSED",
			},
		});

		return res.status(200).json({
			status: true,
			message: "Transaction status updated successfully!",
			data: transaction,
		});
	} catch (error) {
		Logger.error(
			`Something went wrong while updating transaction status: ${error}`,
		);
		return res
			.status(500)
			.json({ status: false, message: "Something went wrong" });
	}
}

export default {
	updateTransactionStatus,
};
