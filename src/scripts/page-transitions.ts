import barba from '@barba/core';
import { gsap } from 'gsap';
import { animatePageEntrance, stopPageAnimations } from './page-animations';
import { jumpToTopOfNewPage } from './smooth-scroll';

function getOverlay() {
	return document.querySelector<HTMLElement>('.transition-overlay');
}

async function coverScreenWithOverlay() {
	await gsap.to(getOverlay(), {
		scaleY: 1,
		transformOrigin: 'bottom',
		duration: 0.5,
		ease: 'power3.inOut',
	});
}

async function revealScreenFromOverlay() {
	await gsap.to(getOverlay(), {
		scaleY: 0,
		transformOrigin: 'top',
		duration: 0.5,
		ease: 'power3.inOut',
	});
}

export function startPageTransitions() {
	barba.init({
		prevent: ({ el, href }) => el.hasAttribute('data-barba-prevent') || new URL(href, window.location.href).pathname.startsWith('/studio'),
		transitions: [
			{
				name: 'overlay-wipe',
				once({ next }) {
					animatePageEntrance(next.namespace, next.container, 'first-load');
				},
				async leave({ current }) {
					await coverScreenWithOverlay();
					stopPageAnimations();
					current.container.remove();
				},
				async enter({ next }) {
					jumpToTopOfNewPage();
					animatePageEntrance(next.namespace, next.container, 'transition');
					await revealScreenFromOverlay();
				},
			},
		],
	});
}
