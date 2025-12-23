import { Connection, PublicKey } from "@solana/web3.js";

const RPC = process.env.NEXT_PUBLIC_RPC_URL;

export const connection = new Connection(RPC as string, "confirmed");

export const USDC_MINT = new PublicKey(
	"4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
);
