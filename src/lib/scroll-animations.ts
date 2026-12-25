import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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
	useGSAP(
		() => {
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

				for (const el of gsap.utils.toArray<HTMLElement>(
					"[data-scroll-fade]"
				)) {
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
		},
		{ scope }
	);
}

/** Calls `onEnter` once, the first time `target` scrolls into view. */
export function useOnScrolledIntoView(
	target: RefObject<HTMLElement | null>,
	onEnter: () => void
) {
	useGSAP(() => {
		ScrollTrigger.create({
			trigger: target.current,
			start: "top 70%",
			once: true,
			onEnter,
		});
	});
}
