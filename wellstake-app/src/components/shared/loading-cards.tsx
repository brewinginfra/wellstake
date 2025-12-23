import { Skeleton } from "../ui/skeleton";

export default function LoadingCards() {
	return new Array(3)
		.fill(0)
		.map((_, i) => <Skeleton className="h-20 w-full rounded-2xl " key={i} />);
}
