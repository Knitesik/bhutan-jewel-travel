import { format } from "date-fns";
import { MessageCircleIcon } from "lucide-react";
import { useRef } from "react";
import { buttonVariants } from "#/components/ui/button";
import type { Tour } from "#/data/bjt";
import { IT, tours, WHATSAPP } from "#/data/bjt";
import { useScrollAnimations } from "#/lib/scroll-animations";
import { cn } from "#/lib/utils";
import type { Block, Doc } from "#/lib/wp/api";
import AltitudeProfile from "./AltitudeProfile";
import { Blocks, CardGrid } from "./Blocks";
import Enquire from "./Enquire";
import type { PlanProps } from "./fields";
import { usePlan } from "./fields";
import PageHeader from "./PageHeader";
import SiteLink from "./SiteLink";
import { h2, h3, head, lead, section, wrap } from "./styles";

/** Every internal address the page's own content already links to. */
function linkedFrom(blocks: Block[]) {
	const seen = new Set<string>();
	for (const b of blocks) {
		const html =
			b.type === "html"
				? b.html
				: b.type === "tabs" || b.type === "faq"
					? b.items.map((i) => i.html).join("")
					: "";
		for (const m of html.matchAll(/href="(\/[^"#]*)/gu)) {
			seen.add(m[1]);
		}
		if (b.type === "cards") {
			for (const c of b.items) {
				seen.add(c.href);
			}
		}
		if (b.type === "links") {
			for (const l of b.links) {
				seen.add(l.href);
			}
		}
	}
	return seen;
}

function readingTime(blocks: Block[]) {
	const words = blocks
		.map((b) => (b.type === "html" ? b.html.replace(/<[^>]+>/gu, " ") : ""))
		.join(" ")
		.split(/\s+/u).length;
	return Math.max(1, Math.round(words / 230));
}

/** The home page's altitude chart, for the itineraries it covers. */
function RouteProfile({ tour, plan, update }: PlanProps & { tour: Tour }) {
	return (
		<section className="bg-secondary border-b py-[clamp(40px,6vw,72px)]">
			<div className={wrap}>
				<div
					className="bg-card rounded-2xl border p-[clamp(16px,2.4vw,28px)]"
					data-reveal
				>
					<div className="grid gap-1">
						<h2 className="text-[26px] leading-tight font-semibold tracking-[-0.03em]">
							The route, drawn by altitude
						</h2>
						<p className="text-muted-foreground">
							Pick a day to see where you sleep and which passes you cross.
						</p>
					</div>
					<AltitudeProfile animKey={1} day={plan.day} tour={tour} />
					<ol className="mt-4.5 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-1">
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
						rearranged.
					</p>
				</div>
			</div>
		</section>
	);
}

function Aside({ doc }: { doc: Doc }) {
	const parent = doc.crumbs.at(-1);
	return (
		<aside className="grid content-start gap-8 lg:sticky lg:top-24">
			<div className="bg-secondary grid gap-3 rounded-2xl border p-5">
				<h2 className={h3}>Want this in your trip?</h2>
				<p className="text-muted-foreground text-[15px]">
					Tell us your dates. We reply within 24 hours with a price and a route.
				</p>
				<div className="grid gap-2">
					<a className={buttonVariants({ size: "lg" })} href="#enquire">
						Ask for a price
					</a>
					<a
						className={buttonVariants({ size: "lg", variant: "outline" })}
						href={WHATSAPP}
					>
						<MessageCircleIcon />
						WhatsApp us
					</a>
				</div>
			</div>
			{doc.siblings.length ? (
				<nav aria-label={parent ? `More in ${parent.title}` : "Related pages"}>
					<h2 className="text-muted-foreground mb-1 text-sm font-medium">
						More in {parent?.title ?? "this section"}
					</h2>
					<ul>
						{doc.siblings.slice(0, 14).map((s) => (
							<li key={s.path}>
								<SiteLink
									className="hover:text-foreground text-muted-foreground block border-b py-2.5 text-[15px] leading-snug no-underline"
									href={s.path}
								>
									{s.title}
								</SiteLink>
							</li>
						))}
					</ul>
				</nav>
			) : null}
		</aside>
	);
}

function Empty() {
	return (
		<div className="bg-secondary grid justify-items-start gap-3 rounded-2xl border p-[clamp(20px,3vw,32px)]">
			<h2 className={h3}>We’re still writing this page</h2>
			<p className="text-muted-foreground max-w-[52ch]">
				The details aren’t published yet. Ask us and we’ll send you what we
				have.
			</p>
			<a className={buttonVariants({ size: "lg" })} href="#enquire">
				Ask us
			</a>
		</div>
	);
}

export default function CmsPage({ doc }: { doc: Doc }) {
	const scope = useRef<HTMLElement>(null);
	useScrollAnimations(scope);
	const tour = tours.find((t) => IT + t.url === doc.path);
	const planProps = usePlan(tour?.id);
	const isPost = doc.kind === "post";
	const crumbs = isPost ? [{ title: "Blog", path: "/blog" }] : doc.crumbs;
	const linked = linkedFrom(doc.blocks);
	const more = doc.children.filter((c) => !linked.has(c.path));

	return (
		<main ref={scope}>
			<PageHeader
				crumbs={crumbs}
				image={doc.image}
				lead={isPost ? doc.excerpt : doc.description || doc.excerpt}
				meta={
					isPost ? (
						<>
							<time dateTime={doc.date}>
								{format(new Date(doc.date), "d MMMM yyyy")}
							</time>
							<span>{readingTime(doc.blocks)} min read</span>
						</>
					) : null
				}
				path={doc.path}
				title={doc.title}
			/>
			{tour ? <RouteProfile {...planProps} tour={tour} /> : null}
			<section className={cn(section, "pt-[clamp(40px,6vw,80px)]")}>
				<div
					className={cn(
						wrap,
						"grid items-start gap-[clamp(40px,5vw,80px)] lg:grid-cols-[minmax(0,1fr)_300px]"
					)}
				>
					<article className="min-w-0">
						{doc.blocks.length ? <Blocks blocks={doc.blocks} /> : <Empty />}
					</article>
					<Aside doc={doc} />
				</div>
			</section>
			{more.length ? (
				<section className={cn(section, "bg-secondary border-t")}>
					<div className={wrap}>
						<div className={head} data-reveal-group>
							<h2 className={h2}>In this section</h2>
							<p className={lead}>
								{more.length} more {more.length === 1 ? "page" : "pages"} under{" "}
								{doc.title}.
							</p>
						</div>
						<CardGrid items={more} />
					</div>
				</section>
			) : null}
			<Enquire {...planProps} />
		</main>
	);
}
