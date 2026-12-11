import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

let smoother: ScrollSmoother | undefined;

export function startSmoothScrolling() {
	const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	smoother = ScrollSmoother.create({
		wrapper: '#smooth-wrapper',
		content: '#smooth-content',
		smooth: prefersReducedMotion ? 0 : 1.2,
		smoothTouch: prefersReducedMotion ? 0 : 0.1,
	});
}

export function jumpToTopOfNewPage() {
	smoother?.scrollTop(0);
	window.scrollTo(0, 0);
	ScrollTrigger.refresh();
}

export function pauseScrolling() {
	smoother?.paused(true);
}

export function resumeScrolling() {
	smoother?.paused(false);
}

export function smoothScrollViewport() {
	return document.querySelector<HTMLElement>('#smooth-wrapper');
}
