/**
 * Single entry point for GSAP. Always import from "@/lib/gsap", never from "gsap"
 * directly, so plugins are registered exactly once and only in the browser.
 *
 * Exports: gsap, ScrollTrigger, useGSAP, MOTION_OK.
 * Declarative reveal hooks built on top live in "@/lib/use-gsap-reveal".
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

/** Gate every animation with gsap.matchMedia().add(MOTION_OK, ...) for accessibility. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

if (typeof window !== "undefined") {
	gsap.registerPlugin(useGSAP, ScrollTrigger);
	// Lets the inline failsafe in Layout.astro know GSAP arrived, so it keeps content hidden for hooks.
	(window as Window & { __gsapLoaded?: boolean }).__gsapLoaded = true;

	// Triggers are measured once; islands hydrating or fetching data later change the page height and would
	// leave them stale (a footer trigger past the real max scroll never fires). Re-measure when height settles.
	let lastHeight = 0;
	let timer: number | undefined;
	const refreshOnHeightChange = () => {
		const height = document.documentElement.scrollHeight;
		if (height === lastHeight) return;
		lastHeight = height;
		window.clearTimeout(timer);
		timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
	};
	new ResizeObserver(refreshOnHeightChange).observe(document.documentElement);
}

export { gsap, ScrollTrigger, useGSAP };
