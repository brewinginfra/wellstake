import api from "@/lib/api";
import { connection } from "@/lib/connection";
import logger from "@/lib/logger";
import {
	PublicKey,
	type TransactionInstruction,
	TransactionMessage,
	VersionedTransaction,
} from "@solana/web3.js";

// This function prepares and signs a sponsored transaction
export async function prepareSponsoredTransaction(
	instructions: TransactionInstruction[],
	feePayerAddress: string,
	embeddedWallet: any,
) {
	console.log(instructions, feePayerAddress, embeddedWallet);

	if (!embeddedWallet) {
		throw new Error("No embedded wallet found");
	}

	try {
		const { blockhash } = await connection.getLatestBlockhash();

		const message = new TransactionMessage({
			payerKey: new PublicKey(feePayerAddress),
			recentBlockhash: blockhash,
			instructions,
		}).compileToV0Message();

		const transaction = new VersionedTransaction(message);

		const serializedMessage = Buffer.from(
			transaction.message.serialize(),
		).toString("base64");

		const provider = await embeddedWallet.getProvider();
		const { signature: serializedUserSignature } = await provider.request({
			method: "signMessage",
			params: {
				message: serializedMessage,
			},
		});

		const userSignature = Buffer.from(serializedUserSignature, "base64");
		transaction.addSignature(
			new PublicKey(embeddedWallet.address),
			userSignature,
		);

		const serializedTransaction = Buffer.from(transaction.serialize()).toString(
			"base64",
		);

		const { data } = await api.post("/sponsor-transaction", {
			transaction: serializedTransaction,
		});

		const { transactionHash } = data;
		return transactionHash;
	} catch (error) {
		logger.error(`Error creating sponsored transaction: ${error}`);
		throw error;
	}
}
