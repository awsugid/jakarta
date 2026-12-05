/**
 * Scroll reveals for plain Astro pages/components that have no React island to host
 * useScrollReveal. Call from an Astro <script> (Astro bundles it, so "@/lib/gsap" imports work).
 *
 * Mirrors useScrollReveal in "@/lib/use-gsap-reveal" exactly (autoAlpha fromTo, clearProps only
 * "transform") so the CSS pre-hide in global.css never re-hides an element after it animates.
 * No cleanup: the site has no client-side router, so every navigation is a full page load.
 *
 * Markup: data-gsap="reveal" on loose elements; data-gsap="reveal-group" on a container whose
 * data-gsap="reveal-item" descendants stagger together.
 */
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

const START = "top 85%";
const Y = 32;
const STAGGER = 0.08;

// Lets several scripts (e.g. Footer + a page) call this on overlapping roots without double-animating.
const initialized = new WeakSet<Element>();

export interface StaticRevealOptions {
	/** ScrollTrigger start. Pass "top bottom" for page-bottom content (footer) that may never reach 85%. */
	start?: string;
}

export function initStaticReveal(root: ParentNode = document, { start = START }: StaticRevealOptions = {}) {
	const mm = gsap.matchMedia();

	mm.add(MOTION_OK, () => {
		const from = { autoAlpha: 0, y: Y };
		const to = { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", clearProps: "transform" };

		const claim = (el: HTMLElement) => {
			if (initialized.has(el)) return false;
			initialized.add(el);
			return true;
		};

		const loose = gsap
			.utils.toArray<HTMLElement>('[data-gsap="reveal"]', root)
			.filter((el) => !el.closest('[data-gsap="reveal-group"]') && claim(el));

		if (loose.length) {
			gsap.set(loose, from);
			ScrollTrigger.batch(loose, {
				start,
				once: true,
				onEnter: (batch) => {
					gsap.to(batch, { ...to, stagger: STAGGER, overwrite: true });
				},
			});
		}

		gsap.utils.toArray<HTMLElement>('[data-gsap="reveal-group"]', root).forEach((group) => {
			if (!claim(group)) return;
			const items = gsap.utils.toArray<HTMLElement>('[data-gsap="reveal-item"]', group);
			if (!items.length) return;

			gsap.fromTo(items, from, {
				...to,
				stagger: STAGGER,
				scrollTrigger: { trigger: group, start, once: true },
			});
		});
	});

	// Fonts shifting layout after triggers are measured is the one refresh that matters.
	if (document.fonts && document.fonts.status !== "loaded") {
		document.fonts.ready.then(() => ScrollTrigger.refresh());
	}
}
