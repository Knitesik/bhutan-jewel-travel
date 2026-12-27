import { useRouter } from "@tanstack/react-router";
import { ArrowRightIcon, FileTextIcon, XIcon } from "lucide-react";
import { useState } from "react";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogTitle,
} from "#/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/components/ui/tabs";
import { cn } from "#/lib/utils";
import type { Block, Card, Entry, Img } from "#/lib/wp/api";
import { imageFor } from "./cms-image";
import SiteLink from "./SiteLink";
import { prose } from "./styles";

/** CMS markup. Clicks on links to other pages of the site navigate in place. */
export function Prose({
	className,
	html,
}: {
	className?: string;
	html: string;
}) {
	const router = useRouter();
	const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
		const a = (e.target as HTMLElement).closest("a");
		const href = a?.getAttribute("href");
		if (
			!href?.startsWith("/") ||
			href.startsWith("//") ||
			a?.target ||
			e.button !== 0 ||
			e.metaKey ||
			e.ctrlKey ||
			e.shiftKey ||
			e.altKey
		) {
			return;
		}
		e.preventDefault();
		router.navigate({ href });
	};
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: delegates clicks on the links inside
		// biome-ignore lint/a11y/useKeyWithClickEvents: links inside keep their own keyboard behaviour
		// biome-ignore lint/a11y/noNoninteractiveElementInteractions: skip
		<div
			className={cn(prose, className)}
			// biome-ignore lint/security/noDangerouslySetInnerHtml: cleaned on the server to a short list of tags
			dangerouslySetInnerHTML={{ __html: html }}
			// biome-ignore lint/performance/noJsxPropsBind: skip
			onClick={onClick}
		/>
	);
}

export function CmsImage({
	img,
	className,
	sizes,
	priority,
}: {
	className?: string;
	img: Img;
	priority?: boolean;
	sizes?: string;
}) {
	return (
		<img
			alt={img.alt}
			className={className}
			decoding="async"
			fetchPriority={priority ? "high" : undefined}
			height={img.height}
			loading={priority ? "eager" : "lazy"}
			sizes={img.srcset ? (sizes ?? img.sizes) : undefined}
			src={img.src}
			srcSet={img.srcset}
			width={img.width}
		/>
	);
}

/** One page as a picture, a title and a line of text, in the style of the home page's places. */
export function PageCard({
	href,
	title,
	text,
	image,
	meta,
}: {
	href: string;
	image: Img | null;
	meta?: string;
	text?: string;
	title: string;
}) {
	return (
		<SiteLink
			className="group grid content-start gap-1 no-underline"
			href={href}
		>
			<div className="bg-muted mb-2.5 aspect-[4/3] overflow-hidden rounded-xl">
				<CmsImage
					className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
					img={imageFor(image, href)}
					sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
				/>
			</div>
			{meta ? (
				<span className="text-muted-foreground text-sm">{meta}</span>
			) : null}
			<h3 className="decoration-marigold text-[20px] leading-snug font-semibold tracking-[-0.025em] text-balance decoration-2 underline-offset-4 group-hover:underline">
				{title}
			</h3>
			{text ? (
				<p className="text-muted-foreground line-clamp-3 max-w-[44ch] text-[15px]">
					{text}
				</p>
			) : null}
		</SiteLink>
	);
}

export function CardGrid({
	items,
	className,
}: {
	className?: string;
	items: (Card | Entry)[];
}) {
	return (
		<ul
			className={cn(
				"grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3",
				className
			)}
			data-reveal-group
		>
			{items.map((c) => {
				const href = "path" in c ? c.path : c.href;
				const text = "excerpt" in c ? c.excerpt : c.text;
				return (
					<li key={href + c.title}>
						<PageCard href={href} image={c.image} text={text} title={c.title} />
					</li>
				);
			})}
		</ul>
	);
}

/** A list of links in the style of the home page's "more ways to travel" rows. */
export function LinkRows({
	links,
	className,
}: {
	className?: string;
	links: { href: string; label: string; note?: string }[];
}) {
	return (
		<div
			className={cn(
				"grid gap-x-[clamp(24px,5vw,72px)] sm:grid-cols-2",
				className
			)}
			data-reveal-group
		>
			{links.map((l) => {
				const file = /\.(pdf|docx?|xlsx?)$/iu.test(l.href);
				return (
					<SiteLink
						className="group flex items-center justify-between gap-4 border-b py-4 font-medium no-underline"
						href={l.href}
						key={l.href + l.label}
						{...(file ? { target: "_blank", rel: "noopener" } : {})}
					>
						<span>
							{l.label}
							{l.note ? (
								<small className="text-muted-foreground block text-[15px] font-normal">
									{l.note}
								</small>
							) : null}
						</span>
						{file ? (
							<FileTextIcon className="text-muted-foreground size-4.5 flex-none" />
						) : (
							<ArrowRightIcon className="text-muted-foreground size-4.5 flex-none transition-transform group-hover:translate-x-1" />
						)}
					</SiteLink>
				);
			})}
		</div>
	);
}

function TabsBlock({ items }: { items: { html: string; title: string }[] }) {
	return (
		<Tabs className="flex flex-col gap-0" defaultValue={0}>
			<div className="-mx-1 [scrollbar-width:none] overflow-x-auto">
				<TabsList className="h-auto! gap-1 border-b px-1 pb-0" variant="line">
					{items.map((t, i) => (
						<TabsTrigger
							className="h-auto flex-none rounded-none px-3 py-3 text-[15px] group-data-horizontal/tabs:after:bottom-[-1px]"
							key={t.title}
							value={i}
						>
							{t.title}
						</TabsTrigger>
					))}
				</TabsList>
			</div>
			{items.map((t, i) => (
				<TabsContent className="pt-7" key={t.title} value={i}>
					<Prose className="text-[17px]" html={t.html} />
				</TabsContent>
			))}
		</Tabs>
	);
}

function FaqBlock({ items }: { items: { html: string; title: string }[] }) {
	return (
		<Accordion className="max-w-[68ch]">
			{items.map((q) => (
				<AccordionItem key={q.title} value={q.title}>
					<AccordionTrigger className="text-[17px] tracking-[-0.01em]">
						{q.title.replace(/^\d+\.\s*/u, "")}
					</AccordionTrigger>
					<AccordionContent>
						<Prose
							className="text-muted-foreground text-[15px] [&_p]:pl-0!"
							html={q.html}
						/>
					</AccordionContent>
				</AccordionItem>
			))}
		</Accordion>
	);
}

function GalleryBlock({ images }: { images: (Img & { full: string })[] }) {
	const [open, setOpen] = useState<number | null>(null);
	const shown = open === null ? null : images[open];
	return (
		<>
			<ul
				className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4"
				data-reveal-group
			>
				{images.map((img, i) => (
					<li key={img.full}>
						<button
							aria-label={img.alt ? `View ${img.alt}` : "View photo"}
							className="bg-muted focus-visible:ring-ring/50 block aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl outline-none focus-visible:ring-3"
							onClick={() => setOpen(i)}
							type="button"
						>
							<img
								alt={img.alt}
								className="size-full object-cover transition-transform duration-500 hover:scale-[1.04]"
								decoding="async"
								loading="lazy"
								src={img.full}
							/>
						</button>
					</li>
				))}
			</ul>
			<Dialog onOpenChange={(o) => !o && setOpen(null)} open={shown !== null}>
				<DialogContent
					className="max-w-[min(1100px,94vw)] gap-3 rounded-2xl p-2 sm:max-w-[min(1100px,94vw)]"
					showCloseButton={false}
				>
					<DialogTitle className="sr-only">{shown?.alt || "Photo"}</DialogTitle>
					{shown ? (
						<img
							alt={shown.alt}
							className="max-h-[80vh] w-full rounded-lg object-contain"
							src={shown.full}
						/>
					) : null}
					<div className="flex items-center justify-between gap-3 px-2 pb-1">
						<p className="text-muted-foreground text-sm">{shown?.alt}</p>
						<DialogClose
							aria-label="Close"
							className="hover:bg-muted rounded-full p-2"
						>
							<XIcon className="size-4" />
						</DialogClose>
					</div>
				</DialogContent>
			</Dialog>
		</>
	);
}

/** Renders the cleaned CMS blocks of a page in order. */
export function Blocks({ blocks }: { blocks: Block[] }) {
	return (
		<div className="grid gap-10">
			{blocks.map((b, i) => {
				const key = `${b.type}-${i}`;
				switch (b.type) {
					case "html":
						return <Prose html={b.html} key={key} />;
					case "tabs":
						return <TabsBlock items={b.items} key={key} />;
					case "faq":
						return <FaqBlock items={b.items} key={key} />;
					case "gallery":
						return <GalleryBlock images={b.images} key={key} />;
					case "links":
						return (
							<LinkRows
								key={key}
								links={b.links.map((l) => ({ href: l.href, label: l.label }))}
							/>
						);
					case "cards":
						return <CardGrid items={b.items} key={key} />;
					default:
						return null;
				}
			})}
		</div>
	);
}
