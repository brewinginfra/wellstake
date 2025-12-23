import api from "@/lib/api";
import logger from "@/lib/logger";

export async function CheckUsername(username: string) {
	try {
		if (!username) {
			return false;
		}

		const { data } = await api.post(`/user/check/${username}`, {
			username,
		});

		return data.status;
	} catch (error) {
		logger.error(`Error checking username: ${error}`);
	}
}

export async function searchUsername(username: string) {
	try {
		if (!username) {
			return false;
		}

		const { data } = await api.get(`/friend/search/${username}`);

		return data.data;
	} catch (error) {
		logger.error(`Error checking username: ${error}`);
	}
}
