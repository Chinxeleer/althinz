import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { studioEase } from '../studio-ease';

gsap.registerPlugin(ScrollTrigger);

export function revealMomentsGalleryOnScroll(page: HTMLElement) {
	const heading = page.querySelector<HTMLElement>('[data-moments-heading]');
	const momentPhotos = page.querySelectorAll<HTMLElement>('[data-moment-photo]');
	const momentCaptions = page.querySelectorAll<HTMLElement>('[data-moment-card] figcaption');

	const reveals = gsap.context(() => {
		if (heading) {
			gsap.from(heading, {
				yPercent: 100,
				duration: 0.9,
				ease: studioEase,
				scrollTrigger: { trigger: heading, start: 'top 85%' },
			});
		}

		gsap.set(momentPhotos, { clipPath: 'inset(100% 0 0 0)' });
		gsap.set(momentCaptions, { autoAlpha: 0 });

		ScrollTrigger.batch(momentPhotos, {
			start: 'top 90%',
			once: true,
			onEnter: (images) => {
				gsap.to(images, { clipPath: 'inset(0% 0 0 0)', duration: 0.9, ease: studioEase, stagger: 0.1 });
				const captions = images.map((image) => image.nextElementSibling);
				gsap.to(captions, { autoAlpha: 1, duration: 0.5, delay: 0.4, stagger: 0.1 });
			},
		});
	}, page);

	return () => reveals.revert();
}
