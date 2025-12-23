"use client";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import api from "@/lib/api";
import { UploadButton } from "@/lib/uploadthing";
import { useUser } from "@/store/user";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import imageCompression from "browser-image-compression";
import clsx from "clsx";
import { PaperclipIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export default function ChatBox({ challenge }: { challenge: any }) {
	const { user } = useUser();
	const queryClient = useQueryClient();

	const [messageInput, setMessageInput] = useState("");
	const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

	const [fileUrl, setFileUrl] = useState<string | undefined>();

	const messagesEndRef = useRef<HTMLDivElement>(null);

	const handleSendMessage = async () => {
		if (messageInput.trim() || fileUrl) {
			try {
				const { data } = await api.post("/message", {
					challengeId: challenge.id,
					userId: user.id,
					message: messageInput,
					url: fileUrl,
				});

				if (!data.status) {
					toast.error(
						"Something went wrong sending your message, please try again",
					);
					return;
				}

				queryClient.invalidateQueries({
					queryKey: ["chatMessages", user?.id],
				});

				setMessageInput("");
				setFileUrl(undefined);
				setIsUploadDialogOpen(false);
			} catch (error) {
				toast.error("Failed to send message");
			}
		}
	};

	const { data: messages } = useQuery({
		queryKey: ["chatMessages", user?.id],
		queryFn: async () => {
			const { data } = await api.get(`/message/${challenge?.id}`);
			return data.data;
		},
		enabled: !!challenge?.id,
		refetchOnWindowFocus: "always",
		refetchOnReconnect: true,
	});

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages]);

	return (
		<div className="flex h-[70dvh] w-full flex-col justify-between gap-4">
			<Card className="h-full overflow-hidden rounded-xl bg-transparent p-4">
				<ScrollArea className="h-full" aria-orientation="vertical">
					<div className="flex flex-col space-y-2">
						{messages?.length > 0 ? (
							[...messages]?.map((msg: any, index: number) => {
								const isMe = msg.userId === user.id;
								const isImage = msg.type === "image";

								const ImageAttachment = () => {
									return (
										<Image
											src={msg.url}
											alt="File"
											height={400}
											width={400}
											className="rounded-2xl"
										/>
									);
								};

								return (
									<div
										key={index}
										className={clsx(
											"max-w-xs rounded-lg px-3 py-2 text-sm",
											isMe
												? "self-end bg-blue-500 text-white"
												: "self-start bg-gray-200",
											isImage && " bg-transparent px-0 py-0",
										)}
									>
										{isImage && <ImageAttachment />}
										{!(isMe || isImage) && (
											<div className="mb-1 text-gray-500 text-xs">
												{msg?.user?.username}
											</div>
										)}
										{msg.message}
									</div>
								);
							})
						) : (
							<p className="text-center text-gray-400 text-sm">
								No messages yet
							</p>
						)}
						<div ref={messagesEndRef} />
					</div>
				</ScrollArea>
			</Card>

			<div className="mt-4 flex items-center space-x-2">
				<Input
					value={messageInput}
					onChange={(e) => setMessageInput(e.target.value)}
					onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
					placeholder="Type a message"
					className="flex-1"
				/>

				<Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
					<DialogTrigger asChild>
						<Button variant="outline">
							<PaperclipIcon className="h-4 w-4" />
						</Button>
					</DialogTrigger>
					<DialogContent className="sm:max-w-md">
						<DialogHeader>
							<DialogTitle>Upload File</DialogTitle>
						</DialogHeader>
						{fileUrl ? (
							<div className="mt-2 flex items-center space-x-2">
								<Image src={fileUrl} alt="File" height={400} width={400} />
							</div>
						) : (
							<UploadButton<OurFileRouter>
								endpoint="imageUploader"
								onClientUploadComplete={(res) => {
									// Do something with the response

									setFileUrl(res?.[0].ufsUrl);
								}}
								onUploadError={(error: Error) => {
									// Do something with the error.
									alert(`ERROR! ${error.message}`);
								}}
								onBeforeUploadBegin={async (files) => {
									const options = {
										maxSizeMB: 1,
										maxWidthOrHeight: 1920,
										useWebWorker: true,
									};

									const compressedFile = await imageCompression(
										files[0],
										options,
									);

									return [compressedFile];

									// Preprocess files before uploading (e.g. rename them)
								}}
								onUploadBegin={(name) => {
									// Do something once upload begins
									console.log("Uploading: ", name);
								}}
							/>
						)}
						<DialogFooter>
							<Button onClick={() => handleSendMessage()} disabled={!fileUrl}>
								Send
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>

				<Button onClick={() => handleSendMessage()}>Send</Button>
			</div>
		</div>
	);
}
