import { toast } from "sonner";

export const copyToClipboard = (text: string) => {
	navigator.clipboard.writeText(text);
	toast.success("Copied to clipboard");
};
