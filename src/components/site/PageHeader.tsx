import { ChevronRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "#/lib/utils";
import type { Img } from "#/lib/wp/api";
import { CmsImage } from "./Blocks";
import { imageFor } from "./cms-image";
import SiteLink from "./SiteLink";
import { wrap } from "./styles";

interface Props {
	children?: ReactNode;
	crumbs: { path: string; title: string }[];
	image: Img | null;
	lead?: string;
	meta?: ReactNode;
	path: string;
	title: string;
}

/** The top of every CMS page: trail, title and a photo cut on the diagonal like the home hero. */
export default function PageHeader({
	crumbs,
	title,
	lead,
	image,
	path,
	meta,
	children,
}: Props) {
	const img = imageFor(image, path);
	return (
		<header className="relative border-b">
			<div
				className={cn(
					wrap,
					"lg:grid lg:min-h-[min(480px,62vh)] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center"
				)}
			>
				<div
					className="relative z-2 grid content-center gap-5 pt-10 pb-9 lg:py-16"
					data-scroll-fade
				>
					<nav aria-label="Breadcrumb">
						<ol className="text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm">
							<li>
								<SiteLink
									className="hover:text-foreground no-underline"
									href="/"
								>
									Home
								</SiteLink>
							</li>
							{crumbs.map((c) => (
								<li className="inline-flex items-center gap-1.5" key={c.path}>
									<ChevronRightIcon aria-hidden className="size-3.5" />
									<SiteLink
										className="hover:text-foreground no-underline"
										href={c.path}
									>
										{c.title}
									</SiteLink>
								</li>
							))}
						</ol>
					</nav>
					<h1 className="max-w-[20ch] text-[clamp(36px,4.6vw,60px)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance">
						{title}
					</h1>
					{lead ? (
						<p className="text-muted-foreground line-clamp-4 max-w-[52ch] text-lg text-pretty">
							{lead}
						</p>
					) : null}
					{meta ? (
						<div className="text-muted-foreground flex flex-wrap gap-x-4 gap-y-1 text-sm">
							{meta}
						</div>
					) : null}
					{children}
				</div>
			</div>
			<figure className="h-[min(340px,80vw)] overflow-hidden [clip-path:polygon(0_12%,100%_0,100%_100%,0_100%)] lg:absolute lg:inset-y-0 lg:right-0 lg:left-[52%] lg:h-auto lg:[clip-path:polygon(17%_0,100%_0,100%_100%,0_100%)]">
				<CmsImage
					className="size-full object-cover"
					img={img}
					priority
					sizes="(min-width: 1024px) 50vw, 100vw"
				/>
			</figure>
		</header>
	);
}
