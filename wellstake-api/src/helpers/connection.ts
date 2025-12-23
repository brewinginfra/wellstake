import { Connection } from "@solana/web3.js";
import { env } from "../config/envalid";
// import { env } from "./env.js";

const RPC = env.RPC_URL;

export const connection = new Connection(RPC as string, "confirmed");
