// Turns WordPress/Elementor markup into a small set of content blocks that
// the site renders with its own components. Runs on the server only.

import type { HTMLElement, Node } from "node-html-parser";
import { NodeType, parse } from "node-html-parser";

export interface Img {
	alt: string;
	height?: number;
	sizes?: string;
	src: string;
	srcset?: string;
	width?: number;
}

export interface LinkItem {
	href: string;
	label: string;
}

export type Block =
	| { html: string; type: "html" }
	| { items: { html: string; title: string }[]; type: "tabs" }
	| { items: { html: string; title: string }[]; type: "faq" }
	| { images: (Img & { full: string })[]; type: "gallery" }
	| { links: LinkItem[]; type: "links" }
	| { items: Card[]; type: "cards" };

export interface Card {
	href: string;
	image: Img | null;
	text: string;
	title: string;
}

export interface Cleaned {
	blocks: Block[];
	/** The first paragraph of real text, for cards and meta descriptions. */
	excerpt: string;
	/** The first image, used as the page's hero and taken out of the body. */
	image: Img | null;
}

const HOST = /^https?:\/\/(www\.)?bhutanjeweltravel\.bt/iu;

/** Headings that mark the repeated Elementor sidebar on most pages. */
const SIDEBAR = new Set([
	"tour packages",
	"quick navigation",
	"fill form & get best deals",
	"attractions",
]);

/** Buttons that only point at the old attractions index. */
const DROP_BUTTON = /^view (all )?attractions$/iu;
/** Tabs whose content is a contact form or address block. */
const DROP_TAB = /^contact( us)?$/iu;

const KEEP_ATTRS: Record<string, string[]> = {
	a: ["href"],
	img: ["src", "srcset", "sizes", "alt", "width", "height"],
	td: ["colspan", "rowspan"],
	th: ["colspan", "rowspan"],
	ol: ["start"],
};

/** Elements that only carry styling; their children are kept. */
const UNWRAP = new Set([
	"span",
	"div",
	"font",
	"section",
	"article",
	"center",
	"label",
]);
const REMOVE =
	"script, style, noscript, form, fieldset, input, textarea, select, button, iframe, svg, i.fas, i.far, i.fab, i[aria-hidden], .screen-reader-response, .wpcf7";

/** Internal links become site paths without a trailing slash; uploads and other sites stay absolute. */
export function localHref(href: string): string {
	const h = href.trim();
	if (!HOST.test(h)) {
		return h;
	}
	const path = h.replace(HOST, "") || "/";
	if (path.startsWith("/wp-content/")) {
		return `https://bhutanjeweltravel.bt${path}`;
	}
	const [p, hash] = path.split("#");
	const clean = p.replace(/\/+$/u, "") || "/";
	return hash ? `${clean}#${hash}` : clean;
}

const text = (el: HTMLElement) => el.text.replace(/\s+/gu, " ").trim();

function cleanNode(el: HTMLElement) {
	for (const r of el.querySelectorAll(REMOVE)) {
		r.remove();
	}
	// Deepest first, so unwrapping never skips a child.
	const all = el.querySelectorAll("*").reverse();
	for (const node of all) {
		const tag = node.rawTagName?.toLowerCase();
		if (!tag) {
			continue;
		}
		if (UNWRAP.has(tag)) {
			node.replaceWith(...node.childNodes);
			continue;
		}
		if (tag === "b") {
			node.tagName = "strong";
		}
		const keep = KEEP_ATTRS[tag] ?? [];
		for (const name of Object.keys(node.attributes)) {
			if (!keep.includes(name.toLowerCase())) {
				node.removeAttribute(name);
			}
		}
		if (tag === "a") {
			const href = node.getAttribute("href");
			if (href) {
				node.setAttribute("href", localHref(href));
			} else {
				node.replaceWith(...node.childNodes);
			}
		}
		if (tag === "img") {
			node.setAttribute("loading", "lazy");
			node.setAttribute("decoding", "async");
		}
		if (
			(tag === "p" || tag === "strong" || tag === "em" || /^h\d$/u.test(tag)) &&
			!node.querySelector("img") &&
			text(node) === ""
		) {
			node.remove();
		}
	}
	return el.innerHTML
		.replace(/&nbsp;/gu, " ")
		.replace(/(<br\s*\/?>\s*){2,}/gu, "<br>")
		.replace(/\s{2,}/gu, " ")
		.trim();
}

function toImg(el: HTMLElement): Img | null {
	const src = el.getAttribute("src");
	if (!src || src.startsWith("data:")) {
		return null;
	}
	const num = (v?: string) => (v && Number(v) > 0 ? Number(v) : undefined);
	return {
		src,
		srcset: el.getAttribute("srcset") || undefined,
		sizes: el.getAttribute("sizes") || undefined,
		alt: el.getAttribute("alt")?.trim() ?? "",
		width: num(el.getAttribute("width")),
		height: num(el.getAttribute("height")),
	};
}

const NAV_WIDGET =
	/elementor-widget-(heading|icon-list|button|image|divider|spacer)\b/u;

/**
 * Removes the repeated sidebar: a boilerplate heading and the run of link
 * lists, buttons and pictures that follows it in the same column.
 */
function removeSidebars(root: HTMLElement) {
	for (const h of root.querySelectorAll(".elementor-widget-heading")) {
		if (!SIDEBAR.has(text(h).toLowerCase())) {
			continue;
		}
		let next = h.nextElementSibling;
		while (next && NAV_WIDGET.test(next.getAttribute("class") ?? "")) {
			const after = next.nextElementSibling;
			next.remove();
			next = after;
		}
		h.remove();
	}
}

function widgetType(w: HTMLElement) {
	return (
		w.getAttribute("data-widget_type")?.split(".")[0] ??
		/elementor-widget-([a-z-]+)/u.exec(w.getAttribute("class") ?? "")?.[1] ??
		""
	);
}

function pairs(w: HTMLElement, titleSel: string) {
	const items: { html: string; title: string }[] = [];
	for (const t of w.querySelectorAll(titleSel)) {
		const id = t.getAttribute("aria-controls");
		const content = id ? w.querySelector(`#${id}`) : null;
		const title = text(t);
		if (content && title && !DROP_TAB.test(title)) {
			const html = cleanNode(content);
			if (html) {
				items.push({ title, html });
			}
		}
	}
	return items;
}

function linksOf(w: HTMLElement): LinkItem[] {
	return w
		.querySelectorAll("a[href]")
		.map((a) => ({
			href: localHref(a.getAttribute("href") ?? ""),
			label: text(a),
		}))
		.filter((l) => l.label && !DROP_BUTTON.test(l.label));
}

/** Walks Elementor widgets in page order and turns each into blocks. */
function fromElementor(root: HTMLElement, blocks: Block[]) {
	const push = (b: Block) => {
		const last = blocks.at(-1);
		if (b.type === "html" && last?.type === "html") {
			last.html += b.html;
		} else if (b.type === "links" && last?.type === "links") {
			last.links.push(...b.links);
		} else {
			blocks.push(b);
		}
	};

	for (const w of root.querySelectorAll(".elementor-widget")) {
		const body = w.querySelector(".elementor-widget-container") ?? w;
		const type = widgetType(w);
		if (type === "heading" && SIDEBAR.has(text(w).toLowerCase())) {
			continue;
		}
		switch (type) {
			case "heading":
			case "text-editor":
			case "image": {
				const html = cleanNode(body);
				if (html) {
					push({ type: "html", html });
				}
				break;
			}
			case "tabs": {
				const items = pairs(w, ".elementor-tab-desktop-title");
				if (items.length) {
					push({ type: "tabs", items });
				}
				break;
			}
			case "toggle":
			case "accordion": {
				const items = pairs(w, ".elementor-tab-title");
				if (items.length) {
					push({ type: "faq", items });
				}
				break;
			}
			case "image-gallery": {
				const images = w.querySelectorAll(".gallery-item").flatMap((g) => {
					const img = g.querySelector("img");
					const i = img && toImg(img);
					const full = g.querySelector("a")?.getAttribute("href") ?? i?.src;
					return i && full ? [{ ...i, full }] : [];
				});
				if (images.length) {
					blocks.push({ type: "gallery", images });
				}
				break;
			}
			case "button":
			case "icon-list": {
				const links = linksOf(w);
				if (links.length) {
					push({ type: "links", links });
				} else {
					const items = w
						.querySelectorAll("li")
						.map(text)
						.filter(Boolean)
						.map((t) => `<li>${t}</li>`)
						.join("");
					if (items) {
						push({ type: "html", html: `<ul>${items}</ul>` });
					}
				}
				break;
			}
			default:
				break;
		}
	}
}

const READ_MORE = /^(read|learn) more\.?$/iu;

const isElement = (n: Node): n is HTMLElement =>
	n.nodeType === NodeType.ELEMENT_NODE;

/** A heading that is nothing but one link to another page of the site. */
function cardHeading(n: Node) {
	if (!(isElement(n) && /^h[2-5]$/iu.test(n.rawTagName))) {
		return null;
	}
	const a = n.querySelector("a");
	const href = a?.getAttribute("href");
	return a && href?.startsWith("/") && text(a) === text(n) && text(n)
		? { href, title: text(n) }
		: null;
}

/** An image on its own, or wrapped in a link. */
function loneImage(n: Node | undefined) {
	if (!(n && isElement(n))) {
		return null;
	}
	if (n.rawTagName === "img") {
		return toImg(n);
	}
	const imgs = n.querySelectorAll("img");
	return imgs.length === 1 && text(n) === "" ? toImg(imgs[0]) : null;
}

/**
 * Elementor listings are an image, a linked heading, a line of text and often
 * a "Read more" button. Lifts runs of those out of the prose into cards.
 */
function liftCards(input: Block[]): Block[] {
	// Drop "Read more" buttons that repeat a heading link just above, so the
	// image, heading and text of each listing end up in one stretch of html.
	const blocks: Block[] = [];
	for (const b of input) {
		const last = blocks.at(-1);
		if (
			b.type === "links" &&
			last?.type === "html" &&
			b.links.every(
				(l) => READ_MORE.test(l.label) && last.html.includes(`href="${l.href}"`)
			)
		) {
			continue;
		}
		if (b.type === "html" && last?.type === "html") {
			last.html += b.html;
		} else {
			blocks.push(b);
		}
	}

	const out: Block[] = [];
	const add = (b: Block) => {
		const last = out.at(-1);
		if (b.type === "cards" && last?.type === "cards") {
			last.items.push(...b.items);
		} else if (b.type === "html" && last?.type === "html") {
			last.html += b.html;
		} else {
			out.push(b);
		}
	};

	for (const b of blocks) {
		if (b.type === "links") {
			// A "Read more" that repeats the card just above it says nothing new.
			const last = out.at(-1);
			const links = b.links.filter(
				(l) =>
					!(
						READ_MORE.test(l.label) &&
						last?.type === "cards" &&
						last.items.some((c) => c.href === l.href)
					)
			);
			if (links.length) {
				add({ type: "links", links });
			}
			continue;
		}
		if (b.type !== "html") {
			add(b);
			continue;
		}
		const nodes = parse(b.html).childNodes.filter(
			(n) => isElement(n) || n.textContent.trim()
		);
		let buf: Node[] = [];
		const flush = () => {
			const html = buf
				.map((n) => n.toString())
				.join("")
				.trim();
			if (html) {
				add({ type: "html", html });
			}
			buf = [];
		};
		for (let i = 0; i < nodes.length; i++) {
			const head = cardHeading(nodes[i]);
			const image = loneImage(buf.at(-1));
			const next = nodes[i + 1];
			const hasText =
				next &&
				isElement(next) &&
				next.rawTagName === "p" &&
				!cardHeading(next);
			if (!(head && (image || hasText))) {
				buf.push(nodes[i]);
				continue;
			}
			if (image) {
				buf.pop();
			}
			flush();
			add({
				type: "cards",
				items: [
					{
						...head,
						image,
						text: hasText ? text(next as HTMLElement).slice(0, 240) : "",
					},
				],
			});
			if (hasText) {
				i++;
			}
		}
		flush();
	}
	// A single card without a picture reads better as a plain link.
	return out.map((b) =>
		b.type === "cards" && b.items.length === 1 && !b.items[0].image
			? {
					type: "html",
					html: `<h3><a href="${b.items[0].href}">${b.items[0].title}</a></h3><p>${b.items[0].text}</p>`,
				}
			: b
	);
}

function firstParagraph(blocks: Block[]) {
	for (const b of blocks) {
		const html =
			b.type === "html"
				? b.html
				: b.type === "tabs"
					? (b.items[1]?.html ?? b.items[0]?.html)
					: "";
		if (!html) {
			continue;
		}
		for (const p of parse(html).querySelectorAll("p")) {
			const t = text(p);
			if (t.length > 60) {
				return t.length > 220
					? `${t.slice(0, 217).replace(/\s+\S*$/u, "")}…`
					: t;
			}
		}
	}
	return "";
}

/** Takes the first image out of the leading html blocks so it can head the page. */
function takeHero(blocks: Block[]): Img | null {
	for (const b of blocks.slice(0, 3)) {
		if (b.type !== "html") {
			continue;
		}
		const root = parse(b.html);
		const img = root.querySelector("img");
		if (img) {
			const i = toImg(img);
			const holder = img.closest("figure") ?? img.closest("a") ?? img;
			holder.remove();
			b.html = root.innerHTML;
			return i;
		}
	}
	return null;
}

/** `takeImage`: lift the first picture out of the body to head the page. */
export function cleanContent(html: string, takeImage = true): Cleaned {
	const root = parse(html, { comment: false });
	const blocks: Block[] = [];

	if (root.querySelector(".elementor-widget")) {
		for (const r of root.querySelectorAll(
			".elementor-widget-shortcode, .elementor-widget-social-icons, .elementor-widget-hfe-basic-posts, .elementor-widget-divider, .elementor-widget-spacer"
		)) {
			r.remove();
		}
		removeSidebars(root);
		fromElementor(root, blocks);
	} else {
		const cleaned = cleanNode(root);
		if (cleaned) {
			blocks.push({ type: "html", html: cleaned });
		}
	}

	// The page title is shown in the page header, so drop a leading h1.
	const first = blocks[0];
	if (first?.type === "html") {
		first.html = first.html.replace(/^\s*<h1>[\s\S]*?<\/h1>/u, "");
	}
	for (const b of blocks) {
		if (b.type === "html") {
			b.html = b.html
				.replace(/<(\/?)h1>/gu, "<$1h2>")
				.replace(/<h([2-6])>([\s\S]*?)<\/h\1>/gu, (m, _l, inner: string) =>
					SIDEBAR.has(plain(inner).toLowerCase()) ? "" : m
				);
		}
	}

	const lifted = liftCards(blocks);
	const image = takeImage ? takeHero(lifted) : null;
	const kept = lifted.filter((b) => b.type !== "html" || b.html.trim());
	return { blocks: kept, image, excerpt: firstParagraph(kept) };
}

export function plain(html: string) {
	return parse(html).text.replace(/\s+/gu, " ").trim();
}
