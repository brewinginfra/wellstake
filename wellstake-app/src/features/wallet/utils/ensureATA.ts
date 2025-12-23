import { connection } from "@/lib/connection";
import {
	createAssociatedTokenAccountInstruction,
	getAccount,
	getAssociatedTokenAddress,
} from "@solana/spl-token";
import { Keypair, type PublicKey, Transaction } from "@solana/web3.js";

/**
 * Ensures that the receiver has an ATA for USDC.
 */
export async function ensureAssociatedTokenAccount({
	mint,
	owner,
	payer,
}: {
	mint: PublicKey;
	owner: PublicKey;
	payer: PublicKey; // usually the sender
}): Promise<PublicKey> {
	const ata = await getAssociatedTokenAddress(mint, owner);

	try {
		await getAccount(connection, ata);
		// Token account exists
	} catch (err) {
		// Token account doesn't exist — create it
		const createIx = createAssociatedTokenAccountInstruction(
			payer, // payer (sender) pays for the account creation
			ata, // the new ATA address
			owner, // who owns this token account
			mint, // token mint (e.g., USDC)
		);

		const tx = new Transaction().add(createIx);
		const signature = await connection.sendTransaction(tx, [
			Keypair.fromSecretKey(
				Uint8Array.from(JSON.parse(process.env.SENDER_SECRET!)),
			),
		]);
		await connection.confirmTransaction(signature, "confirmed");
	}

	return ata;
}
