import bodyParser from "body-parser";
import cors from "cors";
import express, {
	type Express,
	type NextFunction,
	type Request,
	type Response,
} from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

import { env } from "./config/envalid";

import Logger from "./utils/logger";

import { Keypair, VersionedTransaction } from "@solana/web3.js";
import bs58 from "bs58";
import { connection } from "./helpers/connection";
import { isAuth } from "./middleware/auth";
import authRoutes from "./routes/auth.route";
import challengesRoutes from "./routes/challenges.route";
import friendRoutes from "./routes/friend.route";
import messageRoutes from "./routes/message.route";
import sessionRoutes from "./routes/session.route";
import transactionRoutes from "./routes/transaction.route";
import userRoutes from "./routes/user.route";

const app: Express = express();
app.use(helmet());
app.use(bodyParser.json());
app.use(cors());
app.use(
	rateLimit({
		windowMs: 15 * 60 * 1000, // 15 minutes
		max: 100, // limit each IP to 100 requests per windowMs
	}),
);

app.use((req, res, next) => {
	const ip = req.ip || req.socket.remoteAddress || "127.0.0.1";
	const method = req.method;
	const url = req.originalUrl || req.url;
	const startTime = Date.now();

	res.on("finish", () => {
		const duration = Date.now() - startTime;
		const statusCode = res.statusCode;

		// Determine status indicator emoji based on status code
		let statusEmoji = "✅";
		if (statusCode >= 400 && statusCode < 500) {
			statusEmoji = "⚠️";
		} else if (statusCode >= 500) {
			statusEmoji = "❌";
		}

		// Create a common log message format
		const logMsg = `${statusEmoji} ${method} ${url} | 🌐 ${ip} | ${statusCode} | ⏱️ ${duration}ms`;

		// Log for both request and response in a cleaner format
		Logger.info(`📨 INCOMING ${logMsg}`); // Incoming request
		Logger.info(`📤 OUTGOING ${logMsg}`); // Outgoing response
	});

	res.on("error", (err) => {
		Logger.error(`🔥 ${method} ${url} | 🌐 ${ip} | 💥 ${err.message}`);
	});

	next();
});

const FEE_PAYER_PRIVATE_KEY = env.FEE_PAYER_PRIVATE_KEY;
const FEE_PAYER_ADDRESS = env.FEE_PAYER_ADDRESS;
const feePayerWallet = Keypair.fromSecretKey(
	bs58.decode(FEE_PAYER_PRIVATE_KEY),
);

app.use("/auth", authRoutes);
app.use("/challenge", challengesRoutes);
app.use("/user", userRoutes);
app.use("/session", sessionRoutes);
app.use("/friend", friendRoutes);
app.use("/message", messageRoutes);
app.use("/transaction", transactionRoutes);

app.post("/sponsor-transaction", isAuth, async (req, res): Promise<any> => {
	try {
		const { transaction: serializedTransaction } = req.body;

		if (!serializedTransaction) {
			return res.status(400).json({ error: "Missing transaction data" });
		}

		const transactionBuffer = Buffer.from(serializedTransaction, "base64");
		const transaction = VersionedTransaction.deserialize(transactionBuffer);

		const message = transaction.message;
		const accountKeys = message.getAccountKeys();
		const feePayerIndex = 0;
		const feePayer = accountKeys.get(feePayerIndex);

		if (!feePayer || feePayer.toBase58() !== FEE_PAYER_ADDRESS) {
			return res.status(403).json({
				error: "Invalid fee payer in transaction",
			});
		}

		for (const instruction of message.compiledInstructions) {
			const programId = accountKeys.get(instruction.programIdIndex);

			if (
				programId &&
				programId.toBase58() === "11111111111111111111111111111111"
			) {
				if (instruction.data[0] === 2) {
					const senderIndex = instruction.accountKeyIndexes[0];
					const senderAddress = accountKeys.get(senderIndex);

					if (senderAddress && senderAddress.toBase58() === FEE_PAYER_ADDRESS) {
						return res.status(403).json({
							error: "Transaction attempts to transfer funds from fee payer",
						});
					}
				}
			}
		}

		transaction.sign([feePayerWallet]);

		const signature = await connection.sendTransaction(transaction);

		return res.status(200).json({
			transactionHash: signature,
			message: "Transaction sent successfully",
		});
	} catch (error) {
		console.error("Error processing transaction:", error);
		return res.status(500).json({
			error: "Failed to process transaction",
			details: error.message,
		});
	}
});

app.get("/health", (_, res) => {
	res.status(200).json({ status: "ok" });
});

app.get("/", (_, res) => {
	res.send("Wellstake API!");
});

app.use((error: any, req: Request, res: Response, next: NextFunction) => {
	const statusCode = error.statusCode || 500;
	const message = error.message || "Some error occured!";

	res.status(statusCode).json({ error: error, message: message });
});

process.on("SIGINT", () => {
	console.log("\nGracefully shutting down from SIGINT (Ctrl-C)");
	// some other closing procedures go here
	process.exit(0);
});

app.listen(env.PORT, () => {
	Logger.info(`Server started on port ${env.PORT}`);
});
