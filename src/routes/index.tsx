import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { About, Faq } from "#/components/site/AboutFaq";
import Costs from "#/components/site/Costs";
import Enquire from "#/components/site/Enquire";
import Hero from "#/components/site/Hero";
import { Places, Ways } from "#/components/site/Places";
import SearchPalette from "#/components/site/SearchPalette";
import Seasons from "#/components/site/Seasons";
import SiteFooter from "#/components/site/SiteFooter";
import SiteNav from "#/components/site/SiteNav";
import Tours from "#/components/site/Tours";
import type { PlanState } from "#/data/bjt";
import { findTour, initialPlan } from "#/data/bjt";
import { useScrollAnimations } from "#/lib/scroll-animations";
import { useTheme } from "#/lib/theme-provider.tsx";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	const [plan, setPlan] = useState<PlanState>(initialPlan);
	const [animKey, setAnimKey] = useState(0);
	const [searching, setSearching] = useState(false);
	const theme = useTheme();
	const scope = useRef<HTMLDivElement>(null);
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

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setSearching((v) => !v);
			}
		};
		addEventListener("keydown", onKey);
		return () => removeEventListener("keydown", onKey);
	}, []);

	const planProps = { plan, update, pickTour };

	return (
		<div ref={scope}>
			<SiteNav
				dark={theme.theme === "dark"}
				onSearch={() => setSearching(true)}
			/>
			<Hero {...planProps} />
			<Tours {...planProps} animKey={animKey} onSeen={drawRoute} />
			<Places />
			<Ways />
			<Seasons {...planProps} />
			<Costs {...planProps} />
			<About />
			<Faq />
			<Enquire {...planProps} />
			<SiteFooter onTheme={theme.set} theme={theme.want} />
			<SearchPalette
				onOpenChange={setSearching}
				onPickTour={pickTour}
				open={searching}
			/>
		</div>
	);
}
