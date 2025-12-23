export type ApiResponse<T> = {
	content: T;
	success: boolean;
	message?: string;
};
