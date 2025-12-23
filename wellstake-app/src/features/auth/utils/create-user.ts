import api from "@/lib/api";
import logger from "@/lib/logger";

export const createUser = async ({
	email,
	name,
}: { email: string; name: string }) => {
	try {
		const { data } = await api.post("/auth/login", {
			email,
			name,
		});

		return data.data;
	} catch (error) {
		logger.error(error);
	}
};
