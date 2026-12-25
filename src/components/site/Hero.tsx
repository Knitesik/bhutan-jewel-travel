import { Button, buttonVariants } from "#/components/ui/button";
import { Label } from "#/components/ui/label";
import { WHATSAPP } from "#/data/bjt";
import type { PlanProps } from "./fields";
import { MonthSelect, PeopleInput, TourSelect } from "./fields";
import { field, wrap } from "./styles";

const facts = [
	["Running tours since 2009", "Registered tour and trek operator"],
	["Reply within 24 hours", "With a price and an itinerary"],
	["Guide, car and driver", "Included on every tour"],
	["Visa handled for you", "We file it from Thimphu"],
];

export default function Hero(props: PlanProps) {
	return (
		<>
			<header className="relative border-b" id="top">
				<div
					className={`${wrap} lg:grid lg:min-h-[min(640px,78vh)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center`}
				>
					<div
						className="relative z-2 grid gap-5.5 pt-11 pb-8 lg:pt-14 lg:pb-37.5"
						data-scroll-fade
					>
						<h1 className="text-[clamp(42px,5.6vw,72px)] leading-[0.98] font-semibold tracking-[-0.05em] text-balance">
							See Bhutan with the people who live there
						</h1>
						<p className="text-muted-foreground max-w-[42ch] text-lg text-pretty">
							We’re a family-owned operator in Thimphu. We plan the route,
							arrange your visa, and send a guide and driver to meet you at Paro
							airport.
						</p>
						<div className="flex flex-wrap gap-2.5">
							<a className={buttonVariants({ size: "lg" })} href="#tours">
								Compare tours
							</a>
							<a
								className={buttonVariants({ size: "lg", variant: "outline" })}
								href={WHATSAPP}
							>
								Ask us on WhatsApp
							</a>
						</div>
					</div>
				</div>
				<figure className="h-[min(420px,96vw)] overflow-hidden [clip-path:polygon(0_12%,100%_0,100%_100%,0_100%)] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[47%] lg:h-auto lg:[clip-path:polygon(17%_0,100%_0,100%_100%,0_100%)]">
					<img
						alt="Tiger’s Nest monastery on its cliff above the Paro valley"
						className="size-full object-cover object-[42%_22%]"
						data-parallax="6"
						fetchPriority="high"
						height={976}
						src="/img/taktsang.jpg"
						width={1221}
					/>
				</figure>
				<div className="pointer-events-none relative z-3 -mt-16 pb-7 lg:absolute lg:inset-x-0 lg:bottom-8 lg:mt-0 lg:pb-0">
					<div className={wrap}>
						<form
							className="bg-card pointer-events-auto grid grid-cols-2 items-end gap-3 rounded-2xl border p-4 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.35)] md:grid-cols-[1.2fr_1.1fr_1fr_auto]"
							onSubmit={(e) => {
								e.preventDefault();
								props.pickTour(props.plan.tour);
								document.querySelector("#tours")?.scrollIntoView();
							}}
						>
							<div className={`${field} col-span-2 md:col-span-1`}>
								<Label htmlFor="q-tour">How long?</Label>
								<TourSelect id="q-tour" {...props} />
							</div>
							<div className={field}>
								<Label htmlFor="q-month">When?</Label>
								<MonthSelect id="q-month" {...props} />
							</div>
							<div className={field}>
								<Label htmlFor="q-people">How many people?</Label>
								<PeopleInput id="q-people" {...props} />
							</div>
							<Button className="col-span-2 md:col-span-1" type="submit">
								Show my route
							</Button>
						</form>
					</div>
				</div>
			</header>
			<div className={wrap}>
				<ul className="grid grid-cols-2 md:grid-cols-4" data-reveal-group>
					{facts.map(([title, text]) => (
						<li
							className="text-muted-foreground grid content-start gap-0.5 py-4.5 text-[15px] md:border-l md:px-6 md:py-6.5 md:last:border-r"
							key={title}
						>
							<b className="text-foreground text-[17px] font-semibold tracking-[-0.015em]">
								{title}
							</b>
							{text}
						</li>
					))}
				</ul>
			</div>
		</>
	);
}
