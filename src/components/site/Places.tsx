import {
	ArrowRightIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
} from "lucide-react";
import { useRef } from "react";
import { Button } from "#/components/ui/button";
import { PL, places, rows, TP, ways } from "#/data/bjt";
import { cn } from "#/lib/utils";
import SiteLink from "./SiteLink";
import { h2, head, lead, section, wrap } from "./styles";

/** Lines the rail's first card up with the page column, however wide the window. */
const railGutter =
	"px-[max(clamp(16px,3vw,32px),calc((100vw_-_1240px)/2_+_32px))] scroll-px-[max(clamp(16px,3vw,32px),calc((100vw_-_1240px)/2_+_32px))]";

export function Places() {
	const rail = useRef<HTMLUListElement>(null);
	const slide = (d: number) => {
		const el = rail.current;
		if (el) {
			el.scrollBy({
				left: d * 346 * Math.max(1, Math.floor(el.clientWidth / 400)),
				behavior: "smooth",
			});
		}
	};

	return (
		<section className={section} id="places">
			<div
				className={cn(wrap, "flex flex-wrap items-end justify-between gap-5")}
			>
				<div className={cn(head, "mb-0")} data-reveal-group>
					<h2 className={h2}>Ten places, from west to east</h2>
					<p className={lead}>
						You land in Paro. The further east you go, the longer the drives and
						the fewer the visitors.
					</p>
				</div>
				<div className="flex gap-2">
					<Button
						aria-label="Previous places"
						onClick={() => slide(-1)}
						size="icon-lg"
						variant="outline"
					>
						<ChevronLeftIcon />
					</Button>
					<Button
						aria-label="More places"
						onClick={() => slide(1)}
						size="icon-lg"
						variant="outline"
					>
						<ChevronRightIcon />
					</Button>
				</div>
			</div>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: lets keyboard users scroll the rail */}
			<ul
				aria-label="Places to visit"
				className={cn(
					"mt-[clamp(28px,4vw,48px)] flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto",
					railGutter
				)}
				data-reveal-group
				ref={rail}
				tabIndex={0}
			>
				{places.map(([name, img, text, path, focus]) => (
					<li className="flex-[0_0_min(330px,78vw)] snap-start" key={name}>
						<SiteLink
							className="group grid gap-1 no-underline"
							href={PL + path}
						>
							<img
								alt={name}
								className="mb-2.5 h-102.5 w-full rounded-xl object-cover"
								height={890}
								loading="lazy"
								src={`/img/${img}.jpg`}
								style={{ objectPosition: focus }}
								width={1338}
							/>
							<h3 className="decoration-marigold text-[22px] font-semibold tracking-[-0.03em] decoration-2 underline-offset-4 group-hover:underline">
								{name}
							</h3>
							<p className="text-muted-foreground max-w-[36ch] text-[15px]">
								{text}
							</p>
						</SiteLink>
					</li>
				))}
			</ul>
		</section>
	);
}

/** The first tile is large; the next two share its height; the last two split a row. */
const tileSpan = (i: number) => {
	if (i === 0) {
		return "h-100 md:col-span-7 md:row-span-2 md:h-auto";
	}
	return i < 3
		? "h-67.5 md:col-span-5 md:h-auto"
		: "h-67.5 md:col-span-6 md:h-auto";
};

export function Ways() {
	return (
		<section className={cn(section, "pt-0")} id="ways">
			<div className={wrap}>
				<div className={head} data-reveal-group>
					<h2 className={h2}>Choose what the trip is about</h2>
					<p className={lead}>
						Start from an interest and we’ll build the days around it.
					</p>
				</div>
				<div
					className="grid grid-cols-1 gap-3.5 md:auto-rows-[300px] md:grid-cols-12"
					data-reveal-group
				>
					{ways.map(([title, img, alt, focus, path, text], i) => (
						<SiteLink
							className={cn(
								"group relative flex items-end overflow-hidden rounded-2xl text-white no-underline",
								tileSpan(i)
							)}
							href={TP + path}
							key={title}
						>
							<img
								alt={alt}
								className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
								height={890}
								loading="lazy"
								src={`/img/${img}.jpg`}
								style={{ objectPosition: focus }}
								width={1338}
							/>
							<div className="absolute inset-x-0 top-[15%] bottom-0 bg-linear-to-b from-transparent via-black/62 via-55% to-black/88" />
							<div className="relative z-1 grid gap-1 p-5.5">
								<h3
									className={cn(
										"text-[22px] font-semibold tracking-[-0.03em]",
										i === 0 && "text-[clamp(26px,3vw,36px)] leading-[1.1]"
									)}
								>
									{title}
								</h3>
								<p className="max-w-[46ch] text-[15px] text-white/90">{text}</p>
							</div>
						</SiteLink>
					))}
				</div>
				<div
					className="mt-7 grid gap-x-[clamp(24px,5vw,72px)] md:grid-cols-2"
					data-reveal-group
				>
					{rows.map(([title, text, path]) => (
						<SiteLink
							className="group flex items-center justify-between gap-4 border-b py-4 font-medium no-underline"
							href={TP + path}
							key={title}
						>
							<span>
								{title}
								<small className="text-muted-foreground block text-[15px] font-normal">
									{text}
								</small>
							</span>
							<ArrowRightIcon className="text-muted-foreground size-4.5 flex-none transition-transform group-hover:translate-x-1" />
						</SiteLink>
					))}
				</div>
			</div>
		</section>
	);
}
