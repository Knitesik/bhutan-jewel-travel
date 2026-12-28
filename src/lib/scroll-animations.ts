import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";

type Gsap = typeof import("gsap").default;
type Trigger = typeof import("gsap/ScrollTrigger").ScrollTrigger;

interface Lib {
	gsap: Gsap;
	ScrollTrigger: Trigger;
}

let loading: Promise<Lib> | undefined;
/** Set once GSAP has loaded, so later pages can set up before they paint. */
let loaded: Lib | undefined;

/**
 * GSAP, loaded in the browser only. Importing it starts a timer, which
 * Cloudflare Workers refuse outside a request, and the server never animates.
 */
function loadGsap() {
	loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
		([{ default: gsap }, { ScrollTrigger }]) => {
			gsap.registerPlugin(ScrollTrigger);
			loaded = { gsap, ScrollTrigger };
			return loaded;
		}
	);
	return loading;
}

// Fetched as soon as the page's code runs, so it is ready by hydration.
if (typeof window !== "undefined") {
	loadGsap();
}

/** Runs `setup` in a GSAP context once GSAP has loaded, and reverts it on unmount. */
function useGsapContext(
	setup: (lib: Lib) => (() => void) | undefined,
	scope?: RefObject<HTMLElement | null>
) {
	const latest = useRef(setup);
	latest.current = setup;
	// A layout effect, so elements hide before the browser first paints them.
	useLayoutEffect(() => {
		let ctx: gsap.Context | undefined;
		let gone = false;
		const run = (lib: Lib) => {
			if (!gone) {
				ctx = lib.gsap.context(
					() => latest.current(lib),
					scope?.current ?? undefined
				);
			}
		};
		if (loaded) {
			run(loaded);
		} else {
			loadGsap().then(run);
		}
		return () => {
			gone = true;
			ctx?.revert();
		};
	}, [scope]);
}

/** Where an element must reach before it animates in: a little above the bottom of the window. */
const START = "top 86%";

/**
 * Scroll animations for everything inside `scope`, driven by data attributes so
 * components only mark what moves:
 *
 * - `data-reveal`: the element fades up when it scrolls into view.
 * - `data-reveal-group`: its children fade up one after another.
 * - `data-parallax="8"`: the image drifts by that many percent of its height as the
 *   page scrolls past. It is scaled up to cover the drift, so its parent needs
 *   `overflow-hidden`; `clip-path` alone hides it but the page still scrolls sideways.
 * - `data-scroll-fade`: the element eases up and fades as its parent scrolls away.
 *
 * Nothing moves when the visitor has asked for reduced motion.
 */
export function useScrollAnimations(scope: RefObject<HTMLElement | null>) {
	useGsapContext(({ gsap }) => {
		const mm = gsap.matchMedia();
		mm.add("(prefers-reduced-motion: no-preference)", () => {
			for (const el of gsap.utils.toArray<HTMLElement>("[data-reveal]")) {
				gsap.from(el, {
					autoAlpha: 0,
					y: 32,
					duration: 0.9,
					ease: "power3.out",
					scrollTrigger: { trigger: el, start: START, once: true },
				});
			}

			for (const group of gsap.utils.toArray<HTMLElement>(
				"[data-reveal-group]"
			)) {
				gsap.from(group.children, {
					autoAlpha: 0,
					y: 24,
					duration: 0.8,
					ease: "power3.out",
					stagger: 0.08,
					scrollTrigger: { trigger: group, start: START, once: true },
				});
			}

			for (const img of gsap.utils.toArray<HTMLElement>("[data-parallax]")) {
				const amount = Number(img.dataset.parallax) || 8;
				gsap.fromTo(
					img,
					// Scaled up so the drift never uncovers an edge.
					{ yPercent: -amount, scale: 1 + (amount * 2.5) / 100 },
					{
						yPercent: amount,
						ease: "none",
						scrollTrigger: {
							trigger: img.parentElement,
							start: "top bottom",
							end: "bottom top",
							scrub: true,
						},
					}
				);
			}

			for (const el of gsap.utils.toArray<HTMLElement>("[data-scroll-fade]")) {
				gsap.to(el, {
					autoAlpha: 0.2,
					y: -48,
					ease: "none",
					scrollTrigger: {
						trigger: el.parentElement,
						start: "top top",
						end: "bottom top",
						scrub: true,
					},
				});
			}
		});
		return () => mm.revert();
	}, scope);
}

/** Calls `onEnter` once, the first time `target` scrolls into view. */
export function useOnScrolledIntoView(
	target: RefObject<HTMLElement | null>,
	onEnter: () => void
) {
	useGsapContext(({ ScrollTrigger }) => {
		ScrollTrigger.create({
			trigger: target.current,
			start: "top 70%",
			once: true,
			onEnter,
		});
	});
}
