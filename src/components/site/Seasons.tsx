import { bars, months, monthText } from "#/data/bjt";
import { cn } from "#/lib/utils";
import type { PlanProps } from "./fields";
import SiteLink from "./SiteLink";
import { h2, head, lead, section, wrap } from "./styles";

const barColor: Record<string, string> = {
	"": "bg-foreground",
	g: "bg-marigold",
	v: "bg-lavender",
};

export default function Seasons({ plan, update }: PlanProps) {
	return (
		<section className={cn(section, "bg-secondary border-y")} id="seasons">
			<div className={wrap}>
				<div className={head} data-reveal-group>
					<h2 className={h2}>Spring and autumn are clearest</h2>
					<p className={lead}>
						Every month has a reason to visit. Tap one to see what’s on.
					</p>
				</div>
				<div className="grid items-stretch gap-[clamp(24px,4vw,56px)] lg:grid-cols-[minmax(0,1fr)_330px]">
					<div>
						<div className="grid grid-cols-12">
							{months.map((m, i) => (
								<button
									aria-label={m}
									aria-pressed={i === plan.month}
									className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 aria-pressed:bg-muted aria-pressed:text-foreground min-h-11 cursor-pointer rounded-t-lg text-center text-sm outline-none focus-visible:ring-3 aria-pressed:font-semibold"
									key={m}
									onClick={() => update({ month: i })}
									type="button"
								>
									<span className="sm:hidden">{m.slice(0, 1)}</span>
									<span className="max-sm:hidden">{m.slice(0, 3)}</span>
								</button>
							))}
						</div>
						<div className="relative border-t py-2" data-reveal-group>
							<i
								className="bg-muted absolute inset-y-0 w-1/12 transition-[left] duration-250"
								style={{ left: `${plan.month / 0.12}%` }}
							/>
							{bars.map(([label, cls, ranges]) => (
								<div key={label}>
									<p className="text-muted-foreground relative pt-2.5 text-sm">
										{label}
									</p>
									<div className="relative mt-1 h-4">
										{ranges.map(([start, len]) => (
											<span
												className={cn(
													"absolute inset-y-0 rounded-[5px]",
													barColor[cls]
												)}
												key={start}
												style={{
													left: `${start / 0.12}%`,
													width: `${len / 0.12}%`,
												}}
											/>
										))}
									</div>
								</div>
							))}
						</div>
						<p
							aria-live="polite"
							className="mt-5 min-h-[3.2em] max-w-[60ch] text-[17px]"
						>
							<b className="font-semibold">{months[plan.month]}.</b>{" "}
							{monthText[plan.month]}
						</p>
						<p className="text-muted-foreground text-sm">
							Festival dates follow the lunar calendar and move each year.{" "}
							<SiteLink
								className="underline"
								href="/trip-planner/bhutan-festivals"
							>
								Check the festival dates
							</SiteLink>
						</p>
					</div>
					<img
						alt="An atsara, or festival clown, in a red mask with a drum"
						className="h-75 w-full rounded-2xl object-cover object-[38%_50%] lg:h-full lg:min-h-85"
						data-reveal
						height={890}
						loading="lazy"
						src="/img/atsara.jpg"
						width={1338}
					/>
				</div>
			</div>
		</section>
	);
}
