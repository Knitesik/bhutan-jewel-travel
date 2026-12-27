import { useEffect, useRef } from "react";
import { buttonVariants } from "#/components/ui/button";
import { findTour, IT, tours } from "#/data/bjt";
import { useOnScrolledIntoView } from "#/lib/scroll-animations";
import { cn } from "#/lib/utils";
import AltitudeProfile from "./AltitudeProfile";
import type { PlanProps } from "./fields";
import SiteLink from "./SiteLink";
import { h2, h3, head, lead, section, wrap } from "./styles";

const more = [
	["8 nights with Haa Valley", "/bhutan-tour-8-nights-with-haa-valley"],
	["Buddhist dharma tour", "/buddhist-dharma-package"],
	["Bhutanese farmers’ daily life", "/bhutanese-farmers-daily-life-tour"],
];

const included = [
	"Bhutan visa processing and local taxes",
	"English-speaking licensed guide",
	"Private car with an experienced driver",
	"Hotels of at least 3 stars, two to a room",
	"Meals, as set out in your quote, and daily mineral water",
];

const extra = [
	"Government nightly fee of US$100 per adult",
	"International and domestic flights",
	"Travel insurance, which you need for the visa",
	"Single rooms, and 4-star, 5-star or boutique hotels",
	"Site entrance fees, alcohol, laundry and tips",
];

const keys: Record<string, number> = {
	ArrowDown: 1,
	ArrowRight: 1,
	ArrowUp: -1,
	ArrowLeft: -1,
};

function PriceList({ title, items }: { items: string[]; title: string }) {
	return (
		<div>
			<h3 className={h3}>{title}</h3>
			<ul className="mt-3">
				{items.map((item) => (
					<li
						className="text-muted-foreground border-t py-2.75 text-[15px]"
						key={item}
					>
						{item}
					</li>
				))}
			</ul>
		</div>
	);
}

export default function Tours({
	plan,
	pickTour,
	update,
	animKey,
	onSeen,
}: PlanProps & { animKey: number; onSeen: () => void }) {
	const tour = findTour(plan.tour);
	const cardRef = useRef<HTMLDivElement>(null);
	// Draw the route line the first time the chart comes into view.
	useOnScrolledIntoView(cardRef, onSeen);
	const tabsRef = useRef<HTMLDivElement>(null);

	// On narrow screens the tabs scroll sideways; keep the chosen one in view.
	useEffect(() => {
		const tb = tabsRef.current;
		const on = tb?.children[tours.indexOf(tour)];
		if (tb && on instanceof HTMLElement && tb.scrollWidth > tb.clientWidth) {
			tb.scrollLeft = on.offsetLeft - tb.offsetLeft - 10;
		}
	}, [tour]);

	const onTabKey = (e: React.KeyboardEvent) => {
		const d = keys[e.key];
		if (!d) {
			return;
		}
		e.preventDefault();
		const i = (tours.indexOf(tour) + d + tours.length) % tours.length;
		pickTour(tours[i].id);
		const next = tabsRef.current?.children[i];
		if (next instanceof HTMLElement) {
			next.focus();
		}
	};

	return (
		<section className={cn(section, "bg-secondary border-t")} id="tours">
			<div className={wrap}>
				<div className={head} data-reveal-group>
					<h2 className={h2}>Six routes, drawn by altitude</h2>
					<p className={lead}>
						Every tour climbs and drops between valleys. Pick one to see where
						you sleep, which passes you cross and how high you’ll be each day.
					</p>
				</div>
				<div
					className="bg-card grid overflow-hidden rounded-2xl border lg:grid-cols-[264px_minmax(0,1fr)]"
					data-reveal
					ref={cardRef}
				>
					<div
						aria-label="Tours"
						className="flex gap-0.5 overflow-x-auto border-b p-2.5 lg:grid lg:content-start lg:border-r lg:border-b-0"
						onKeyDown={onTabKey}
						ref={tabsRef}
						role="tablist"
					>
						{tours.map((t) => (
							<button
								aria-selected={t.id === plan.tour}
								className="hover:bg-secondary focus-visible:ring-ring/50 aria-selected:bg-muted grid flex-[0_0_200px] cursor-pointer gap-px rounded-lg px-3.5 py-3 text-left leading-snug font-medium outline-none focus-visible:ring-3"
								key={t.id}
								onClick={() => pickTour(t.id)}
								role="tab"
								tabIndex={t.id === plan.tour ? 0 : -1}
								type="button"
							>
								{t.name}
								<small className="text-muted-foreground text-sm font-normal">
									{t.n} nights, {t.n + 1} days
								</small>
							</button>
						))}
					</div>
					<div
						aria-live="polite"
						className="p-[clamp(16px,2.4vw,28px)]"
						role="tabpanel"
					>
						<div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
							<div className="grid flex-[1_1_300px] gap-1">
								<h3 className="text-[26px] leading-tight font-semibold tracking-[-0.03em]">
									{tour.name}
								</h3>
								<p className="text-muted-foreground">{tour.sub}</p>
							</div>
							<a className={buttonVariants({ size: "lg" })} href="#enquire">
								Ask for a price
							</a>
						</div>
						<AltitudeProfile animKey={animKey} day={plan.day} tour={tour} />
						<ol className="mt-4.5 grid grid-cols-[repeat(auto-fill,minmax(215px,1fr))] gap-1">
							{tour.days.map((d, i) => (
								<li key={`${d[0]}-${d[2].map((p) => p[0]).join()}`}>
									<button
										aria-pressed={i === plan.day}
										className="group text-muted-foreground hover:bg-secondary focus-visible:ring-ring/50 aria-pressed:bg-marigold aria-pressed:text-marigold-foreground flex size-full cursor-pointer flex-col justify-start rounded-lg p-3 text-left text-[15px] leading-[1.45] outline-none focus-visible:ring-3"
										onClick={() => update({ day: i })}
										type="button"
									>
										<b className="text-foreground block font-semibold group-aria-pressed:text-black">
											Day {i + 1}: {d[0]}
										</b>
										{d[1]}
									</button>
								</li>
							))}
						</ol>
						<p className="text-muted-foreground mt-3.5 text-sm">
							Altitudes are approximate. Any route can be shortened, extended or
							rearranged.{" "}
							<SiteLink className="underline" href={IT + tour.url}>
								Read the full itinerary
							</SiteLink>
						</p>
					</div>
				</div>
				<div
					className="mt-11 grid gap-[clamp(24px,5vw,72px)] sm:grid-cols-2"
					data-reveal-group
				>
					<PriceList items={included} title="In the tour price" />
					<PriceList items={extra} title="Paid separately" />
				</div>
				<div
					className="mt-9 flex flex-wrap items-center gap-2"
					data-reveal-group
				>
					<span className="text-muted-foreground mr-2">More itineraries</span>
					{more.map(([name, path]) => (
						<SiteLink
							className={buttonVariants({ variant: "outline", size: "lg" })}
							href={IT + path}
							key={path}
						>
							{name}
						</SiteLink>
					))}
				</div>
			</div>
		</section>
	);
}
