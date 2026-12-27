import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { buttonVariants } from "#/components/ui/button";
import { cn } from "#/lib/utils";
import { latestPostsQuery } from "#/lib/wp/api";
import { PageCard } from "./Blocks";
import SiteLink from "./SiteLink";
import { h2, head, lead, section, wrap } from "./styles";

/** The newest posts from the CMS blog. Hidden if the CMS can't be reached. */
export default function Journal() {
	const { data: posts } = useQuery(latestPostsQuery(3));
	if (!posts?.length) {
		return null;
	}
	return (
		<section className={cn(section, "pt-0")} id="journal">
			<div className={wrap}>
				<div
					className="flex flex-wrap items-end justify-between gap-5"
					data-reveal-group
				>
					<div className={cn(head, "mb-0")}>
						<h2 className={h2}>Notes from Thimphu</h2>
						<p className={lead}>
							Hidden valleys, temples worth the climb and how to plan the trip,
							from the people who run it.
						</p>
					</div>
					<SiteLink
						className={buttonVariants({ variant: "outline", size: "lg" })}
						href="/blog"
					>
						All posts
					</SiteLink>
				</div>
				<ul
					className="mt-[clamp(28px,4vw,48px)] grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3"
					data-reveal-group
				>
					{posts.map((p) => (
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
	);
}
