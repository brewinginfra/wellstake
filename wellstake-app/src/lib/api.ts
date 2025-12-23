import { getAccessToken } from "@privy-io/react-auth";
import axios from "axios";

const api = axios.create({
	baseURL: "https://wellstake-api-production.up.railway.app",
});

api.interceptors.request.use(async (config) => {
	const token = await getAccessToken();

	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
		config.headers["ngrok-skip-browser-warning"] = "true";
	}

	return config;
});

export default api;
