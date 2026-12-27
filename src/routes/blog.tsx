import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { useRef } from "react";
import { CmsImage, PageCard } from "#/components/site/Blocks";
import { imageFor } from "#/components/site/cms-image";
import Enquire from "#/components/site/Enquire";
import { usePlan } from "#/components/site/fields";
import PageHeader from "#/components/site/PageHeader";
import SiteLink from "#/components/site/SiteLink";
import { section, wrap } from "#/components/site/styles";
import { useScrollAnimations } from "#/lib/scroll-animations";
import { cn } from "#/lib/utils";
import { entriesQuery } from "#/lib/wp/api";

export const Route = createFileRoute("/blog")({
	loader: ({ context }) => context.queryClient.ensureQueryData(entriesQuery),
	head: () => ({
		meta: [
			{ title: "Blog | Bhutan Jewel Travel" },
			{
				name: "description",
				content:
					"Travel notes from our team in Thimphu: hidden valleys, temples, wildlife, honeymoons and how to plan a trip to Bhutan.",
			},
		],
	}),
	component: Blog,
});

function Blog() {
	const { data } = useSuspenseQuery(entriesQuery);
	const posts = data
		.filter((e) => e.kind === "post")
		.sort((a, b) => b.date.localeCompare(a.date));
	const [first, ...rest] = posts;
	const scope = useRef<HTMLElement>(null);
	useScrollAnimations(scope);
	const plan = usePlan();

	return (
		<main ref={scope}>
			<PageHeader
				crumbs={[]}
				image={first?.image ?? null}
				lead="Travel notes from our team in Thimphu: hidden valleys, temples worth the climb, wildlife, and how to plan the trip."
				path="/blog"
				title="Notes from Thimphu"
			/>
			<section className={cn(section, "pt-[clamp(40px,6vw,80px)]")}>
				<div className={wrap}>
					{first ? (
						<SiteLink
							className="group mb-12 grid gap-[clamp(20px,4vw,48px)] border-b pb-12 no-underline md:grid-cols-[1.3fr_1fr] md:items-center"
							data-reveal
							href={first.path}
						>
							<div className="bg-muted aspect-[16/10] overflow-hidden rounded-2xl">
								<CmsImage
									className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
									img={imageFor(first.image, first.path)}
									sizes="(min-width: 768px) 60vw, 100vw"
								/>
							</div>
							<div className="grid content-center gap-3">
								<span className="text-muted-foreground text-sm">
									Latest · {format(new Date(first.date), "d MMMM yyyy")}
								</span>
								<h2 className="decoration-marigold text-[clamp(26px,3vw,38px)] leading-[1.08] font-semibold tracking-[-0.035em] text-balance decoration-2 underline-offset-4 group-hover:underline">
									{first.title}
								</h2>
								<p className="text-muted-foreground max-w-[52ch] text-[17px]">
									{first.excerpt}
								</p>
							</div>
						</SiteLink>
					) : null}
					<ul
						className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
						data-reveal-group
					>
						{rest.map((p) => (
							<li key={p.id}>
								<PageCard
									href={p.path}
									image={p.image}
									meta={format(new Date(p.date), "d MMMM yyyy")}
									text={p.excerpt}
									title={p.title}
								/>
							</li>
						))}
					</ul>
				</div>
			</section>
			<Enquire {...plan} />
		</main>
	);
}
