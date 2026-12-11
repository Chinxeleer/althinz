import { gsap } from 'gsap';

export function animateAboutPage(page: HTMLElement) {
	gsap.from(page.querySelectorAll('.reveal'), {
		y: 24,
		opacity: 0,
		duration: 0.6,
		stagger: 0.1,
		ease: 'power2.out',
	});
}
