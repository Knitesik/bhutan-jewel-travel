// Reads the WordPress site, cleans it and keeps it in memory.
// A light list of every page answers first; the full site loads behind it.
// Server only: imported from server function handlers in ./api.ts and the
// startup plugin in ./warm.ts.

import { getRequest } from "@tanstack/react-start/server";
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

/** Every page and post by id, address and slug, without their content. */
interface Index {
	byId: Map<number, Entry>;
	byPath: Map<string, Entry>;
	bySlug: Map<string, Entry>;
	entries: Entry[];
}

interface Store extends Index {
	docs: Map<string, Doc>;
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
/** Enough for menus, breadcrumbs and cards, and a fraction of the size. */
const INDEX_FIELDS = {
	pages:
		"id,slug,type,parent,menu_order,title,link,date,modified,yoast_head_json.description,yoast_head_json.og_image",
	posts:
		"id,slug,type,title,link,date,modified,excerpt,yoast_head_json.description,yoast_head_json.og_image",
};

async function getJson<T>(url: string) {
	const res = await fetch(url, { headers: { accept: "application/json" } });
	if (!res.ok) {
		throw new Error(`WordPress ${res.status} for ${url}`);
	}
	return { items: (await res.json()) as T, res };
}

/**
 * How many batches of 100 to ask for at once before WordPress says how many
 * there are. The site has a little over 100 pages and fewer posts.
 */
const BATCHES = { pages: 2, posts: 1 };

/** Every page or post, asking for all the batches of 100 in parallel. */
async function getAll(kind: "pages" | "posts", fields: string) {
	const batch = (page: number) =>
		getJson<WpItem[]>(
			`${API}/${kind}?per_page=100&page=${page}&_fields=${fields}`
		).then(
			(r) => r,
			// A batch past the end is a 400, not an empty list.
			(error: unknown) => (page > 1 ? null : Promise.reject(error))
		);
	const range = (from: number, to: number) =>
		Array.from({ length: Math.max(0, to - from + 1) }, (_, i) =>
			batch(from + i)
		);
	const first = await Promise.all(range(1, BATCHES[kind]));
	const total = Math.min(
		Number(first[0]?.res.headers.get("x-wp-totalpages") ?? 1),
		20
	);
	const rest = await Promise.all(range(BATCHES[kind] + 1, total));
	return [...first, ...rest].flatMap((r) => r?.items ?? []);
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
function lookup(s: Index, raw: string) {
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
function relink(s: Index, html: string) {
	return html.replace(/href="(\/[^"]*)"/gu, (m, href: string) => {
		const [, hash] = href.split("#");
		const to = lookup(s, href);
		return to ? `href="${to}${hash ? `#${hash}` : ""}"` : m;
	});
}

function relinkBlocks(s: Index, blocks: Block[]) {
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

/** The fields every listing shows, for an item with or without its content. */
function entryOf(
	item: WpItem,
	extra?: Pick<Entry, "excerpt" | "image">
): Entry {
	const meta = item.yoast_head_json;
	return {
		id: item.id,
		kind: item.type === "post" ? "post" : "page",
		title: decode(item.title.rendered),
		path: pathOf(item.link),
		parent: item.parent ?? 0,
		order: item.menu_order ?? 0,
		date: item.date,
		image: extra?.image ?? ogImage(item),
		excerpt:
			extra?.excerpt ||
			meta?.description ||
			// WordPress builds page excerpts from every heading run together;
			// only posts have one worth showing.
			(item.type === "post"
				? decode(item.excerpt?.rendered ?? "").slice(0, 220)
				: ""),
	};
}

/** Cleans one item's content into a page, without its place in the site yet. */
function docOf(item: WpItem): Doc {
	// The SEO image is the one the editors chose; fall back to the first in the body.
	const og = ogImage(item);
	const cleaned = cleanContent(item.content.rendered, !og);
	const firstCard = cleaned.blocks.find((b) => b.type === "cards")?.items[0]
		?.image;
	const meta = item.yoast_head_json;
	const doc: Doc = {
		...entryOf(item, {
			image: og ?? cleaned.image ?? firstCard ?? null,
			excerpt: cleaned.excerpt,
		}),
		modified: item.modified,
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
				decode(inner).toLowerCase() === doc.title.toLowerCase() ? "" : m
		);
	}
	return doc;
}

function indexOf(items: [slug: string, entry: Entry][]): Index {
	const s: Index = {
		byId: new Map(),
		byPath: new Map(),
		bySlug: new Map(),
		entries: [],
	};
	for (const [slug, e] of items) {
		// The front page is the site's own home page.
		if (e.path === "/") {
			continue;
		}
		s.byPath.set(e.path, e);
		s.byId.set(e.id, e);
		if (!s.bySlug.has(slug)) {
			s.bySlug.set(slug, e);
		}
		s.entries.push(e);
	}
	return s;
}

const childrenOf = (s: Index, id: number) =>
	s.entries.filter((e) => e.kind === "page" && e.parent === id).sort(byOrder);

/** Fills in a page's links, breadcrumbs, children and siblings from the index. */
function place(s: Index, doc: Doc) {
	relinkBlocks(s, doc.blocks);
	doc.children = childrenOf(s, doc.id);
	doc.siblings = doc.parent
		? childrenOf(s, doc.parent).filter((e) => e.id !== doc.id)
		: [];
	for (let p = s.byId.get(doc.parent); p; p = s.byId.get(p.parent)) {
		doc.crumbs.unshift({ title: p.title, path: p.path });
	}
	return doc;
}

async function buildIndex(): Promise<Index> {
	const [pages, posts] = await Promise.all([
		getAll("pages", INDEX_FIELDS.pages),
		getAll("posts", INDEX_FIELDS.posts),
	]);
	return indexOf([...pages, ...posts].map((i) => [i.slug, entryOf(i)]));
}

async function build(): Promise<Store> {
	const [pages, posts] = await Promise.all([
		getAll("pages", FIELDS),
		getAll("posts", FIELDS),
	]);
	const items = [...pages, ...posts].map((i) => [i.slug, docOf(i)] as const);
	const docs = new Map(items.map(([, d]) => [d.path, d]));
	// Listings carry only the entry fields, not every page's content.
	const s = indexOf(
		items.map(([slug, d]) => [
			slug,
			{
				id: d.id,
				kind: d.kind,
				title: d.title,
				path: d.path,
				parent: d.parent,
				order: d.order,
				date: d.date,
				image: d.image,
				excerpt: d.excerpt,
			},
		])
	);
	for (const doc of docs.values()) {
		place(s, doc);
	}
	return { ...s, docs };
}

const ignore = () => undefined;

type Req = Request & { waitUntil?: (promise: Promise<unknown>) => void };

/** The request being handled, if there is one (there isn't at startup). */
function currentRequest(): Req | undefined {
	try {
		return getRequest();
	} catch {
		return undefined;
	}
}

/** How long a load started by another request counts as still on its way. */
const GRACE = 30 * 1000;

/**
 * Keeps what load returns, and loads it again in the background once it is
 * older than TTL.
 *
 * Only finished values are shared between requests. Cloudflare Workers can't
 * hand a promise from one request to another, so a request that finds nothing
 * loaded starts its own load (sharing it only with itself), and every load is
 * passed to waitUntil so it finishes after the response is sent.
 */
function cached<T>(load: () => Promise<T>) {
	let ready: { at: number; value: T } | undefined;
	let startedAt = 0;
	let inflight: { owner?: Req; value: Promise<T> } | undefined;

	const start = () => {
		const owner = currentRequest();
		if (inflight && inflight.owner === owner) {
			return inflight.value;
		}
		startedAt = Date.now();
		const value = load();
		const mine = { owner, value };
		inflight = mine;
		const settled = value.then(
			(v) => {
				ready = { at: Date.now(), value: v };
			},
			// Keep serving the last good copy if WordPress is down.
			ignore
		);
		settled.finally(() => {
			if (inflight === mine) {
				inflight = undefined;
			}
		});
		owner?.waitUntil?.(settled);
		return value;
	};

	const get = (): Promise<T> => {
		if (!ready) {
			return start();
		}
		if (Date.now() - ready.at > TTL) {
			// Count the old copy as fresh while this one loads, so other requests
			// don't start loads of their own.
			ready.at = Date.now();
			start().catch(ignore);
		}
		return Promise.resolve(ready.value);
	};
	get.ready = () => ready?.value;
	/** Starts a load nobody waits for, unless one began recently. */
	get.background = () => {
		if (!ready && Date.now() - startedAt < GRACE) {
			return;
		}
		get().catch(ignore);
	};
	return get;
}

function caches() {
	return {
		/** Every page, fully cleaned. */
		site: cached(build),
		/** Every page's title and place, which loads in about half the time. */
		index: cached(buildIndex),
		/** Single pages, fetched one by one until the full site has loaded. */
		singles: new Map<string, ReturnType<typeof cached<Resolved>>>(),
	};
}

// The build bundles this module twice, once for the startup plugin and once
// for the app, so in production both share one copy through globalThis. Dev
// keeps it per module so edits to the cleaning code show on reload. Made on
// first use rather than on import, as Workers allow no I/O outside a request.
const shared = globalThis as { __bjtCms?: ReturnType<typeof caches> };
let local: ReturnType<typeof caches> | undefined;
function cms() {
	if (process.env.NODE_ENV === "production") {
		shared.__bjtCms ??= caches();
		return shared.__bjtCms;
	}
	local ??= caches();
	return local;
}

/**
 * Loads the full site, or refreshes it once stale. The first load waits for
 * the light index, so the two don't slow each other down at WordPress.
 */
function loadSite() {
	const { site, index } = cms();
	if (site.ready()) {
		site.background();
		return;
	}
	index().then(site.background, site.background).catch(ignore);
}

/** Starts loading the CMS, so the first visitor doesn't wait for it. */
export const warm = loadSite;

/** The full site once it has loaded, otherwise the light index. */
function current() {
	loadSite();
	const { site, index } = cms();
	return site.ready() ?? index();
}

export type Resolved =
	| { doc: Doc; type: "doc" }
	| { to: string; type: "redirect" }
	| { type: "missing" };

/** What an address means in the given index, with the page's content from docAt. */
async function resolveIn(
	s: Index,
	path: string,
	docAt: (to: string) => Promise<Doc | undefined>
): Promise<Resolved> {
	const to = lookup(s, path);
	if (to && to !== path) {
		return { type: "redirect", to };
	}
	const doc = to ? await docAt(to) : undefined;
	return doc ? { type: "doc", doc } : { type: "missing" };
}

/** Fetches and cleans just the one page, for while the full site is loading. */
async function resolveOne(path: string) {
	// Asked for by slug alongside the index, as WordPress takes seconds for each.
	const parts = path.split("/").filter(Boolean);
	const slug = encodeURIComponent(parts.at(-1) ?? "");
	// Posts only live at the top level.
	const kinds = parts.length > 1 ? ["pages"] : ["pages", "posts"];
	const guess = Promise.all(
		kinds.map((kind) =>
			getJson<WpItem[]>(`${API}/${kind}?slug=${slug}&_fields=${FIELDS}`).then(
				(r) => r.items,
				() => []
			)
		)
	).then((found) => found.flat());
	const s = await cms().index();
	return resolveIn(s, path, async (to) => {
		const e = s.byPath.get(to);
		if (!e) {
			return;
		}
		const item =
			(await guess).find((i) => i.id === e.id) ??
			(await getJson<WpItem>(`${API}/${e.kind}s/${e.id}?_fields=${FIELDS}`))
				.items;
		return place(s, docOf(item));
	});
}

export function resolve(path: string): Promise<Resolved> {
	const { site, singles } = cms();
	const s = site.ready();
	loadSite();
	if (s) {
		singles.clear();
		return resolveIn(s, path, async (to) => s.docs.get(to));
	}
	let one = singles.get(path);
	if (!one) {
		one = cached(() => resolveOne(path));
		singles.set(path, one);
	}
	return one();
}

export async function entries() {
	return (await current()).entries;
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
	const s = await current();
	return SECTIONS.map(([label, path]) => {
		const section = s.byPath.get(path);
		return {
			label,
			path,
			children: (section ? childrenOf(s, section.id) : []).map((c) => ({
				title: c.title,
				path: c.path,
			})),
		};
	});
}

export async function latestPosts(limit: number) {
	return (await current()).entries
		.filter((e) => e.kind === "post")
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, limit);
}
