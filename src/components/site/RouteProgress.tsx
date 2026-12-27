import { BProgress } from "@bprogress/core";
import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";

/** Waits this long before showing the bar, so cached pages switch without a flicker. */
const DELAY = 120;

/** A thin marigold bar across the top of the window while the next page loads. */
export default function RouteProgress() {
	const pending = useRouterState({ select: (s) => s.status === "pending" });

	useEffect(() => {
		BProgress.configure({ showSpinner: false, minimum: 0.12, speed: 280 });
	}, []);

	useEffect(() => {
		if (!pending) {
			BProgress.done();
			return;
		}
		const timer = setTimeout(() => BProgress.start(), DELAY);
		return () => clearTimeout(timer);
	}, [pending]);

	return null;
}
