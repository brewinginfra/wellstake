import "dotenv/config";

import { cleanEnv, num, str } from "envalid";

export const env = cleanEnv(process.env, {
	NODE_ENV: str({ choices: ["development", "production"] }),
	PORT: num({ default: 8000 }),
	DATABASE_URL: str(),
	PRIVY_APP_ID: str(),
	PRIVY_APP_SECRET: str(),
	RPC_URL: str(),
	FEE_PAYER_PRIVATE_KEY: str(),
	FEE_PAYER_ADDRESS: str(),
});
