import privy from "../config/privy";

export async function getUserWallet(privyId: string) {
	const privyWallet = await privy.getUser({ idToken: privyId });

	return privyWallet.wallet;
}
