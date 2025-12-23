import api from "@/lib/api";
import { usePrivy } from "@privy-io/react-auth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useEffect } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface UserState {
	user: any | null;
	setUser: (user: any | null) => void;
}

const useUserStore = create<UserState>()(
	persist(
		(set) => ({
			user: null,
			setUser: (user) => set({ user }),
		}),
		{
			name: "user-storage",
			storage: createJSONStorage(() => localStorage),
		},
	),
);

export const useUser = () => {
	const { user, setUser } = useUserStore();
	const { authenticated, ready, logout } = usePrivy();

	const { data, error, refetch, isLoading } = useQuery({
		queryKey: ["user"],
		queryFn: async () => {
			try {
				const { data } = await api.get<any>("/user");
				return data.data;
			} catch (error) {
				if (ready && authenticated) {
					if (axios.isAxiosError(error)) {
						if (error.status === 401) {
							await logout();
							window.location.reload();
						}
					}
				}
				throw error;
			}
		},
		enabled: authenticated && ready,
	});

	useEffect(() => {
		if (data) {
			setUser(data);
		}
	}, [data, setUser]);

	const refetchUser = async () => {
		await refetch();
	};

	return { user, isLoading: !ready || isLoading, error, refetchUser };
};

export const useLogout = () => {
	const { logout } = usePrivy();
	const queryClient = useQueryClient();

	return async () => {
		queryClient.setQueryData(["user"], null);
		localStorage.removeItem("user-storage");
		await logout();
		window.location.reload();
	};
};
