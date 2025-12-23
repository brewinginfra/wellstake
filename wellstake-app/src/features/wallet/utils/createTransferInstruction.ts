import { connection, USDC_MINT } from "@/lib/connection";
import {
	ASSOCIATED_TOKEN_PROGRAM_ID,
	TOKEN_PROGRAM_ID,
	createAssociatedTokenAccountInstruction,
	createTransferInstruction,
	getAssociatedTokenAddress,
} from "@solana/spl-token";
import type { PublicKey, TransactionInstruction } from "@solana/web3.js";

/**
 * Prepares instructions to:
 * 1. Create the receiver's USDC ATA if it doesn't exist.
 * 2. Transfer USDC from sender to receiver.
 */
export async function createUSDCTransferInstructions({
	sender,
	receiver,
	amount, // in whole USDC, e.g. 1.5
	payer, // usually same as sender
}: {
	sender: PublicKey;
	receiver: PublicKey;
	amount: number;
	payer: PublicKey;
}): Promise<TransactionInstruction[]> {
	const instructions: TransactionInstruction[] = [];

	const senderATA = await getAssociatedTokenAddress(USDC_MINT, sender);
	const receiverATA = await getAssociatedTokenAddress(USDC_MINT, receiver);

	// Try fetching receiver's ATA — if fails, we create it
	const receiverATAInfo = await connection.getAccountInfo(receiverATA);
	if (!receiverATAInfo) {
		const createATAIx = createAssociatedTokenAccountInstruction(
			payer,
			receiverATA,
			receiver,
			USDC_MINT,
			TOKEN_PROGRAM_ID,
			ASSOCIATED_TOKEN_PROGRAM_ID,
		);
		instructions.push(createATAIx);
	}

	const transferIx = createTransferInstruction(
		senderATA,
		receiverATA,
		sender,
		amount * 1_000_000, // Convert to USDC's 6 decimals
		[],
		TOKEN_PROGRAM_ID,
	);
	instructions.push(transferIx);

	return instructions;
}
