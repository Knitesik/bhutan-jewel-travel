// Reads the whole WordPress site once, cleans it and keeps it in memory.
// Server only: imported from server function handlers in ./api.ts.

import { parse } from "node-html-parser";
import type { Block, Img } from "./clean";
import { cleanContent } from "./clean";

export const WP = process.env.WP_URL ?? "https://bhutanjeweltravel.bt";
const API = `${WP}/wp-json/wp/v2`;
/** How long a copy of the CMS is served before it is fetched again. */
const TTL = 10 * 60 * 1000;

export interface Entry {
	date: string;
	excerpt: string;
	id: number;
	image: Img | null;
	kind: "page" | "post";
	order: number;
	parent: number;
	path: string;
	title: string;
}

export interface Doc extends Entry {
	blocks: Block[];
	children: Entry[];
	crumbs: { path: string; title: string }[];
	description: string;
	modified: string;
	siblings: Entry[];
}

interface Store {
	byId: Map<number, Entry>;
	byPath: Map<string, Doc>;
	bySlug: Map<string, Entry>;
	entries: Entry[];
}

/** Old addresses still linked from the CMS content, mapped to their pages. */
const ALIASES: Record<string, string> = {
	"/attractions": "/places-to-visit-in-bhutan",
	"/tour-prices": "/trip-planner/bhutan-tour-prices-and-fees",
	"/travel-requirements": "/trip-planner/bhutan-travel-requirements",
	"/travel-tips": "/trip-planner/bhutan-travel-guide",
	"/tour-packages/wellness-and-health":
		"/tour-packages/wellness-and-health-treatment",
	"/home": "/",
};

interface WpItem {
	content: { rendered: string };
	date: string;
	excerpt?: { rendered: string };
	id: number;
	link: string;
	menu_order?: number;
	modified: string;
	parent?: number;
	slug: string;
	title: { rendered: string };
	type: string;
	yoast_head_json?: {
		description?: string;
		og_description?: string;
		og_image?: { height?: number; url: string; width?: number }[];
	};
}

const FIELDS =
	"id,slug,type,parent,menu_order,title,link,date,modified,content,excerpt,yoast_head_json";

async function getAll(kind: "pages" | "posts"): Promise<WpItem[]> {
	const out: WpItem[] = [];
	for (let page = 1; page < 20; page++) {
		const res = await fetch(
			`${API}/${kind}?per_page=100&page=${page}&_fields=${FIELDS}`,
			{ headers: { accept: "application/json" } }
		);
		if (!res.ok) {
			throw new Error(`WordPress ${kind} ${res.status}`);
		}
		out.push(...((await res.json()) as WpItem[]));
		if (page >= Number(res.headers.get("x-wp-totalpages") ?? 1)) {
			break;
		}
	}
	return out;
}

const decode = (html: string) => parse(html).text.replace(/\s+/gu, " ").trim();

const pathOf = (link: string) =>
	new URL(link).pathname.replace(/\/+$/u, "") || "/";

function ogImage(item: WpItem): Img | null {
	const og = item.yoast_head_json?.og_image?.[0];
	return og?.url
		? {
				src: og.url,
				alt: decode(item.title.rendered),
				width: Number(og.width) || undefined,
				height: Number(og.height) || undefined,
			}
		: null;
}

function byOrder(a: Entry, b: Entry) {
	return a.order - b.order || a.title.localeCompare(b.title);
}

/** Finds the page or post an address means, following old addresses and bare slugs. */
function lookup(s: Pick<Store, "byPath" | "bySlug">, raw: string) {
	const path = `/${raw.split(/[?#]/u)[0].replace(/^\/+|\/+$/gu, "")}`.replace(
		/^\/$/u,
		"/"
	);
	if (s.byPath.has(path)) {
		return path;
	}
	if (ALIASES[path] !== undefined) {
		return ALIASES[path];
	}
	const slug = path.split("/").pop() ?? "";
	return s.bySlug.get(slug)?.path ?? null;
}

/** Points every internal link at the page's current address. */
function relink(s: Store, html: string) {
	return html.replace(/href="(\/[^"]*)"/gu, (m, href: string) => {
		const [, hash] = href.split("#");
		const to = lookup(s, href);
		return to ? `href="${to}${hash ? `#${hash}` : ""}"` : m;
	});
}

function relinkBlocks(s: Store, blocks: Block[]) {
	const fix = (href: string) =>
		href.startsWith("/") ? (lookup(s, href) ?? href) : href;
	for (const b of blocks) {
		if (b.type === "html") {
			b.html = relink(s, b.html);
		} else if (b.type === "tabs" || b.type === "faq") {
			for (const i of b.items) {
				i.html = relink(s, i.html);
			}
		} else if (b.type === "links") {
			for (const l of b.links) {
				l.href = fix(l.href);
			}
		} else if (b.type === "cards") {
			for (const c of b.items) {
				c.href = fix(c.href);
			}
		}
	}
}

async function build(): Promise<Store> {
	const [pages, posts] = await Promise.all([getAll("pages"), getAll("posts")]);
	const s: Store = {
		byId: new Map(),
		byPath: new Map(),
		bySlug: new Map(),
		entries: [],
	};

	for (const item of [...pages, ...posts]) {
		const path = pathOf(item.link);
		// The front page is the site's own home page.
		if (path === "/") {
			continue;
		}
		// The SEO image is the one the editors chose; fall back to the first in the body.
		const og = ogImage(item);
		const cleaned = cleanContent(item.content.rendered, !og);
		const title = decode(item.title.rendered);
		const meta = item.yoast_head_json;
		const firstCard = cleaned.blocks.find((b) => b.type === "cards")?.items[0]
			?.image;
		const doc: Doc = {
			id: item.id,
			kind: item.type === "post" ? "post" : "page",
			title,
			path,
			parent: item.parent ?? 0,
			order: item.menu_order ?? 0,
			date: item.date,
			modified: item.modified,
			image: og ?? cleaned.image ?? firstCard ?? null,
			excerpt:
				cleaned.excerpt ||
				meta?.description ||
				// WordPress builds page excerpts from every heading run together;
				// only posts have one worth showing.
				(item.type === "post"
					? decode(item.excerpt?.rendered ?? "").slice(0, 220)
					: ""),
			description: meta?.description || meta?.og_description || cleaned.excerpt,
			blocks: cleaned.blocks,
			crumbs: [],
			children: [],
			siblings: [],
		};
		// Drop a leading heading that only repeats the page title.
		const first = doc.blocks[0];
		if (first?.type === "html") {
			first.html = first.html.replace(
				/^\s*<h2>([\s\S]*?)<\/h2>/u,
				(m, inner: string) =>
					decode(inner).toLowerCase() === title.toLowerCase() ? "" : m
			);
		}
		s.byPath.set(path, doc);
		s.byId.set(doc.id, doc);
		if (!s.bySlug.has(item.slug)) {
			s.bySlug.set(item.slug, doc);
		}
	}

	const entry = (d: Doc): Entry => ({
		id: d.id,
		kind: d.kind,
		title: d.title,
		path: d.path,
		parent: d.parent,
		order: d.order,
		date: d.date,
		image: d.image,
		excerpt: d.excerpt,
	});
	s.entries = [...s.byPath.values()].map(entry);

	for (const doc of s.byPath.values()) {
		relinkBlocks(s, doc.blocks);
		doc.children = s.entries
			.filter((e) => e.kind === "page" && e.parent === doc.id)
			.sort(byOrder);
		doc.siblings = doc.parent
			? s.entries
					.filter(
						(e) =>
							e.kind === "page" && e.parent === doc.parent && e.id !== doc.id
					)
					.sort(byOrder)
			: [];
		for (let p = s.byId.get(doc.parent); p; p = s.byId.get(p.parent)) {
			doc.crumbs.unshift({ title: p.title, path: p.path });
		}
	}
	return s;
}

let cached: { at: number; store: Promise<Store> } | null = null;

/** The cleaned site, refreshed in the background once it is older than TTL. */
async function store() {
	const now = Date.now();
	if (!cached) {
		cached = { at: now, store: build() };
		cached.store.catch(() => {
			cached = null;
		});
	} else if (now - cached.at > TTL) {
		const stale = cached.store;
		const fresh = build();
		cached = { at: now, store: stale };
		fresh.then(
			() => {
				cached = { at: Date.now(), store: fresh };
			},
			// Keep serving the last good copy if WordPress is down.
			() => undefined
		);
	}
	return cached.store;
}

export type Resolved =
	| { doc: Doc; type: "doc" }
	| { to: string; type: "redirect" }
	| { type: "missing" };

export async function resolve(path: string): Promise<Resolved> {
	const s = await store();
	const to = lookup(s, path);
	const doc = to ? s.byPath.get(to) : undefined;
	if (to && to !== path) {
		return { type: "redirect", to };
	}
	return doc ? { type: "doc", doc } : { type: "missing" };
}

export async function entries() {
	return (await store()).entries;
}

/** The site's main sections, in menu order, with the pages under each. */
const SECTIONS: [label: string, path: string][] = [
	["Tours", "/bhutan-tour-itineraries"],
	["Places", "/places-to-visit-in-bhutan"],
	["Ways to travel", "/tour-packages"],
	["Plan your trip", "/trip-planner"],
	["About Bhutan", "/about-bhutan"],
];

export interface NavSection {
	children: { path: string; title: string }[];
	label: string;
	path: string;
}

export async function nav(): Promise<NavSection[]> {
	const s = await store();
	return SECTIONS.map(([label, path]) => ({
		label,
		path,
		children: (s.byPath.get(path)?.children ?? []).map((c) => ({
			title: c.title,
			path: c.path,
		})),
	}));
}

export async function latestPosts(limit: number) {
	return (await store()).entries
		.filter((e) => e.kind === "post")
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, limit);
}
