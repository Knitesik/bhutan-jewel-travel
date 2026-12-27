import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useRef, useState } from "react";
import { About, Faq } from "#/components/site/AboutFaq";
import Costs from "#/components/site/Costs";
import Enquire from "#/components/site/Enquire";
import Hero from "#/components/site/Hero";
import Journal from "#/components/site/Journal";
import { Places, Ways } from "#/components/site/Places";
import Seasons from "#/components/site/Seasons";
import Tours from "#/components/site/Tours";
import type { PlanState } from "#/data/bjt";
import { findTour, initialPlan } from "#/data/bjt";
import { useScrollAnimations } from "#/lib/scroll-animations";
import { latestPostsQuery } from "#/lib/wp/api";

export const Route = createFileRoute("/")({
	// The blog teaser is optional; the page renders without it.
	loader: ({ context }) =>
		context.queryClient
			.ensureQueryData(latestPostsQuery(3))
			.catch(() => undefined),
	component: Home,
});

function Home() {
	const [plan, setPlan] = useState<PlanState>(initialPlan);
	const [animKey, setAnimKey] = useState(0);
	const scope = useRef<HTMLElement>(null);
	useScrollAnimations(scope);

	const update = useCallback(
		(patch: Partial<PlanState>) => setPlan((s) => ({ ...s, ...patch })),
		[]
	);
	const pickTour = useCallback((id: string) => {
		const t = findTour(id);
		setPlan((s) => ({ ...s, tour: t.id, day: t.sel, nights: t.n }));
		setAnimKey((k) => k + 1);
	}, []);
	const drawRoute = useCallback(() => setAnimKey((k) => k || 1), []);

	const planProps = { plan, update, pickTour };

	return (
		<main ref={scope}>
			<Hero {...planProps} />
			<Tours {...planProps} animKey={animKey} onSeen={drawRoute} />
			<Places />
			<Ways />
			<Seasons {...planProps} />
			<Costs {...planProps} />
			<Journal />
			<About />
			<Faq />
			<Enquire {...planProps} />
		</main>
	);
}
