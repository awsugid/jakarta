/**
 * Declarative GSAP entrance animations. Mark markup with data attributes, call a hook
 * with the component's root ref; the hook does the rest and honours reduced motion.
 *
 * Why the CSS pre-hide matters: SSR HTML paints before hydration, so global.css hides
 * [data-gsap] targets (opacity: 0) while motion is allowed; these hooks then animate
 * autoAlpha to 1, which writes inline styles that beat that rule. Only transforms are
 * cleared afterwards. Clearing opacity would let the CSS rule hide the element again.
 *
 * Data attributes (all scoped to the ref'd root):
 *   hero-item     useHeroIntro: plays on mount, staggered in DOM order.
 *   reveal        useScrollReveal: each fades up when it enters the viewport.
 *   reveal-group  useScrollReveal: container; its reveal-item children stagger together.
 *   reveal-item   child of a reveal-group (must be inside one, else it stays hidden).
 */
import type { RefObject } from "react";

import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

type ScopeRef = RefObject<HTMLElement | null>;

export interface ScrollRevealOptions {
	/** ScrollTrigger start. Default "top 85%". Avoid clamp(): it floors start at 0, so above-the-fold items would wait for the first scroll. */
	start?: string;
	/** Vertical travel in px. Default 32. */
	y?: number;
	/** Seconds between items. Default 0.08. */
	stagger?: number;
	/** Re-create triggers when these change (e.g. a tab's active value). */
	dependencies?: unknown[];
}

// Fonts shifting layout after triggers are measured is the one refresh that matters.
function refreshWhenFontsReady(isCancelled: () => boolean) {
	if (typeof document === "undefined" || !document.fonts || document.fonts.status === "loaded") return;
	document.fonts.ready.then(() => {
		if (!isCancelled()) ScrollTrigger.refresh();
	});
}

export function useHeroIntro(scopeRef: ScopeRef) {
	useGSAP(
		() => {
			const root = scopeRef.current;
			if (!root) return;

			const mm = gsap.matchMedia();
			mm.add(MOTION_OK, () => {
				const items = gsap.utils.toArray<HTMLElement>('[data-gsap="hero-item"]', root);
				if (!items.length) return;

				gsap.timeline().fromTo(
					items,
					{ autoAlpha: 0, y: 24 },
					{
						autoAlpha: 1,
						y: 0,
						duration: 0.7,
						ease: "power3.out",
						stagger: 0.12,
						clearProps: "transform",
					},
				);
			});

			// matchMedia owns its own context, so useGSAP's cleanup must revert it explicitly.
			return () => mm.revert();
		},
		{ scope: scopeRef },
	);
}

export function useScrollReveal(scopeRef: ScopeRef, opts: ScrollRevealOptions = {}) {
	const { start = "top 85%", y = 32, stagger = 0.08, dependencies = [] } = opts;

	useGSAP(
		() => {
			const root = scopeRef.current;
			if (!root) return;

			let cancelled = false;
			const mm = gsap.matchMedia();

			mm.add(MOTION_OK, () => {
				const from = { autoAlpha: 0, y };
				const to = { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", clearProps: "transform" };

				// Loose elements: batch so siblings entering together stagger instead of popping.
				const loose = gsap
					.utils.toArray<HTMLElement>('[data-gsap="reveal"]', root)
					.filter((el) => !el.closest('[data-gsap="reveal-group"]'));

				if (loose.length) {
					gsap.set(loose, from);
					ScrollTrigger.batch(loose, {
						start,
						once: true,
						onEnter: (batch) => {
							gsap.to(batch, { ...to, stagger, overwrite: true });
						},
					});
				}

				// Groups: one trigger per container so its items always animate as a unit.
				gsap.utils.toArray<HTMLElement>('[data-gsap="reveal-group"]', root).forEach((group) => {
					const items = gsap.utils.toArray<HTMLElement>('[data-gsap="reveal-item"]', group);
					if (!items.length) return;

					gsap.fromTo(items, from, {
						...to,
						stagger,
						scrollTrigger: { trigger: group, start, once: true },
					});
				});
			});

			refreshWhenFontsReady(() => cancelled);

			return () => {
				cancelled = true;
				mm.revert();
			};
		},
		{ scope: scopeRef, dependencies, revertOnUpdate: true },
	);
}
