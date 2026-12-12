import { gsap } from 'gsap';
import { studioEase } from '../studio-ease';
import { createMomentsMarquee } from '../home/moments-marquee';
import { fitTitleToItsFrame } from '../home/fit-text-to-width';
import { fadeOutIntroLoader, isFreshVisit, playIntroLoader } from '../home/intro-loader';
import { revealMomentsGalleryOnScroll } from '../home/moments-gallery-reveal';
import { loadPhotosAsTheyNearTheScreen, loadPhotosNow } from '../home/on-demand-photos';
import { bringLoveLetterToLife } from '../home/love-letter';
import { pauseScrolling, resumeScrolling } from '../smooth-scroll';
import type { PageArrival } from './types';

function prefersReducedMotion() {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function hideHeroUntilRevealed(moments: HTMLElement[], title: HTMLElement, loveNote: HTMLElement) {
	gsap.set(moments, { clipPath: 'inset(0 100% 0 0)' });
	gsap.set([title, loveNote], { autoAlpha: 0 });
}

function wipeInMoments(moments: HTMLElement[]) {
	return gsap.to(moments, { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: studioEase, stagger: 0.05 });
}

function fadeIn(element: Element, delay: number, duration: number) {
	return gsap.to(element, { autoAlpha: 1, duration, delay, ease: 'power1.out' });
}

export function animateHomePage(page: HTMLElement, arrival: PageArrival) {
	const track = page.querySelector<HTMLElement>('[data-moments-track]')!;
	const title = page.querySelector<HTMLElement>('[data-hero-title]')!;
	const loveNote = page.querySelector<HTMLElement>('[data-hero-love-note]')!;
	const loader = page.querySelector<HTMLElement>('[data-intro-loader]');
	const hasThumbnails = !!loader?.querySelector('[data-intro-thumbnail]');
	const shouldPlayIntro = arrival === 'first-load' && loader && hasThumbnails && isFreshVisit() && !prefersReducedMotion();

	if (shouldPlayIntro) {
		loadPhotosNow(loader);
		document.body.append(loader);
		pauseScrolling();
	} else {
		loader?.remove();
	}

	const marquee = createMomentsMarquee(track);
	const onDemandPhotos = loadPhotosAsTheyNearTheScreen(page);
	const stopMomentsGalleryReveal = revealMomentsGalleryOnScroll(page);
	const stopLoveLetter = bringLoveLetterToLife(page);
	hideHeroUntilRevealed(marquee.moments(), title, loveNote);

	function resizeHero() {
		fitTitleToItsFrame(title);
		marquee.remeasureAfterResize();
		onDemandPhotos.watchNewPhotos();
	}

	let isStopped = false;

	async function revealHero() {
		await document.fonts.ready;
		resizeHero();
		window.addEventListener('resize', resizeHero);

		if (shouldPlayIntro) {
			await playIntroLoader(loader, title);
			if (isStopped) return;

			gsap.set(title, { autoAlpha: 1 });
			wipeInMoments(marquee.moments());
			fadeOutIntroLoader(loader, 0.3);
			resumeScrolling();
			await fadeIn(loveNote, 1.1, 0.6);
		} else {
			wipeInMoments(marquee.moments());
			fadeIn(title, 0.5, 0.25);
			await fadeIn(loveNote, 0.7, 0.6);
		}

		if (!isStopped && !prefersReducedMotion()) marquee.startDrifting();
	}

	revealHero();

	return () => {
		isStopped = true;
		marquee.stopDrifting();
		onDemandPhotos.stopWatching();
		window.removeEventListener('resize', resizeHero);
		stopMomentsGalleryReveal();
		stopLoveLetter();
		loader?.remove();
		resumeScrolling();
	};
}
