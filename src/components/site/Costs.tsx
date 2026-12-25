import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "#/components/ui/button";
import { steps } from "#/data/bjt";
import { cn } from "#/lib/utils";
import type { PlanProps } from "./fields";
import { Segmented } from "./fields";
import { h2, h3, head, lead, section, wrap } from "./styles";

const money = (v: number, ind = false) =>
	(ind ? "Nu " : "US$") + v.toLocaleString("en");

const visaSteps = [
	["Send us your dates", "We reply with a price and an itinerary that fits."],
	[
		"Share your documents",
		"A passport valid for six months after you leave Bhutan, a passport photo and travel insurance. We can arrange the insurance.",
	],
	[
		"Pay the fees",
		"The visa fee and nightly fee go to the government with your application.",
	],
	[
		"Get your visa by email",
		"Allow up to five working days. Print it and carry it with your air tickets.",
	],
];

export default function Costs({ plan, update }: PlanProps) {
	const ind = plan.who === "ind";
	const rate = ind ? 1200 : 100;
	const heads = plan.adults + plan.kids + plan.tots;
	const fee = plan.nights * (plan.adults * rate + (plan.kids * rate) / 2);
	const visa = ind ? 0 : heads * 40;

	return (
		<section className={section} id="costs">
			<div
				className={cn(
					wrap,
					"grid items-start gap-[clamp(32px,6vw,96px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]"
				)}
			>
				<div>
					<div className={cn(head, "mb-8")} data-reveal-group>
						<h2 className={h2}>What the government charges</h2>
						<p className={lead}>
							Bhutan asks visitors for a nightly Sustainable Development Fee,
							which helps pay for free healthcare, education and conservation.
							It’s separate from your tour price, so we show it up front.
						</p>
					</div>
					<ol data-reveal-group>
						{visaSteps.map(([title, text], i) => (
							<li
								className="grid grid-cols-[44px_1fr] border-t py-4.5"
								key={title}
							>
								<span className="bg-foreground text-background grid size-7 place-items-center rounded-full text-sm font-semibold">
									{i + 1}
								</span>
								<div>
									<h3 className={h3}>{title}</h3>
									<p className="text-muted-foreground mt-0.5 text-[15px]">
										{text}
									</p>
								</div>
							</li>
						))}
					</ol>
				</div>
				<div
					className="bg-card grid gap-4 rounded-2xl border p-[clamp(18px,3vw,28px)] shadow-[0_24px_48px_-32px_rgb(0_0_0/0.3)]"
					data-reveal
				>
					<h3 className={h3}>Estimate your government fees</h3>
					<Segmented
						label="Where you’re from"
						onChange={(who) => update({ who })}
						options={[
							["intl", "Most countries"],
							["ind", "India"],
						]}
						value={plan.who}
					/>
					<div className="grid gap-3.5">
						{steps.map(([key, label, hint, min, max]) => (
							<div
								className="flex items-center justify-between gap-3 text-[15px] font-medium"
								key={key}
							>
								<span>
									{label}
									{hint ? (
										<small className="text-muted-foreground block text-sm font-normal">
											{hint}
										</small>
									) : null}
								</span>
								<div className="flex flex-none items-center">
									<Button
										aria-label={`Fewer: ${label}`}
										onClick={() =>
											update({ [key]: Math.max(min, plan[key] - 1) })
										}
										size="icon-lg"
										variant="outline"
									>
										<MinusIcon />
									</Button>
									<output className="w-10.5 text-center tabular-nums">
										{plan[key]}
									</output>
									<Button
										aria-label={`More: ${label}`}
										onClick={() =>
											update({ [key]: Math.min(max, plan[key] + 1) })
										}
										size="icon-lg"
										variant="outline"
									>
										<PlusIcon />
									</Button>
								</div>
							</div>
						))}
					</div>
					<div
						aria-live="polite"
						className="text-muted-foreground grid gap-1.5 border-t pt-4 text-[15px] tabular-nums"
					>
						<p className="flex justify-between gap-3">
							<span>
								Nightly fee, {plan.nights} night{plan.nights > 1 ? "s" : ""}
							</span>
							<span>{money(fee, ind)}</span>
						</p>
						<p className="flex justify-between gap-3">
							<span>
								{ind ? "Permit instead of a visa" : `Visa, ${heads} × US$40`}
							</span>
							<span>{ind ? "" : money(visa)}</span>
						</p>
						<span className="text-foreground block text-[42px] leading-[1.1] font-semibold tracking-[-0.045em]">
							{money(fee + visa, ind)}
						</span>
						<span>
							{ind
								? "Nu 1,200 a night for each adult. The ngultrum is worth the same as the Indian rupee."
								: "On top of your tour price. Visitors from Bangladesh pay a different rate, so ask us."}
						</span>
					</div>
				</div>
			</div>
		</section>
	);
}
