import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { studioEase } from '../studio-ease';

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

const BOIL_FRAME_COUNT = 3;
const BOIL_FRAME_MS = 1000 / 12;
const LABEL_PIN_OFFSET_PX = 96;

function boilMarkerTextWhileLetterIsOnScreen(letter: HTMLElement) {
	let frame = 1;
	let msSinceLastFrame = 0;

	function showNextBoilFrame(_time: number, deltaMs: number) {
		msSinceLastFrame += deltaMs;
		if (msSinceLastFrame < BOIL_FRAME_MS) return;
		msSinceLastFrame = 0;
		frame = (frame % BOIL_FRAME_COUNT) + 1;
		letter.dataset.boilFrame = String(frame);
	}

	ScrollTrigger.create({
		trigger: letter,
		start: 'top bottom',
		end: 'bottom top',
		onToggle: ({ isActive }) => (isActive ? gsap.ticker.add(showNextBoilFrame) : gsap.ticker.remove(showNextBoilFrame)),
	});

	return () => {
		gsap.ticker.remove(showNextBoilFrame);
		delete letter.dataset.boilFrame;
	};
}

function writeInWordsAsTheyAreRead(letter: HTMLElement) {
	for (const paragraph of letter.querySelectorAll<HTMLElement>('[data-letter-paragraph]')) {
		gsap.fromTo(
			paragraph.querySelectorAll('[data-letter-word]'),
			{ opacity: 0.12 },
			{
				opacity: 1,
				stagger: 0.04,
				ease: 'none',
				scrollTrigger: { trigger: paragraph, start: 'top 82%', end: 'bottom 58%', scrub: 0.6 },
			},
		);
	}
}

function driftStickersWhileScrolling(letter: HTMLElement) {
	for (const sticker of letter.querySelectorAll<HTMLElement>('[data-letter-sticker]')) {
		const tilt = Number(sticker.dataset.stickerTilt ?? 0);
		const section = sticker.parentElement!;
		gsap.fromTo(
			sticker,
			{ y: 70, rotation: tilt - 7 },
			{ y: -70, rotation: tilt + 7, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true } },
		);
		gsap.from(sticker.querySelector('[data-sticker-art]'), {
			scale: 0.4,
			autoAlpha: 0,
			duration: 0.9,
			ease: 'back.out(1.8)',
			scrollTrigger: { trigger: sticker, start: 'top 88%' },
		});
	}
}

function drawScribblesWhenSeen(letter: HTMLElement) {
	for (const scribble of letter.querySelectorAll<SVGPathElement>('[data-letter-scribble]')) {
		gsap.from(scribble, {
			drawSVG: '0%',
			duration: 1.1,
			ease: studioEase,
			scrollTrigger: { trigger: scribble, start: 'top 85%' },
		});
	}
}

function pinChapterLabelsWhileReading(letter: HTMLElement) {
	for (const chapter of letter.querySelectorAll<HTMLElement>('[data-letter-chapter]')) {
		const label = chapter.querySelector<HTMLElement>('[data-letter-chapter-label]')!;
		ScrollTrigger.create({
			trigger: chapter,
			start: `top top+=${LABEL_PIN_OFFSET_PX}`,
			end: () => `bottom top+=${LABEL_PIN_OFFSET_PX * 2 + label.offsetHeight}`,
			pin: label,
			pinSpacing: false,
			invalidateOnRefresh: true,
		});
	}
}

export function bringLoveLetterToLife(page: HTMLElement) {
	const letter = page.querySelector<HTMLElement>('[data-love-letter]');
	if (!letter || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

	let stopBoiling = () => {};
	const letterAnimations = gsap.context(() => {
		stopBoiling = boilMarkerTextWhileLetterIsOnScreen(letter);
		writeInWordsAsTheyAreRead(letter);
		driftStickersWhileScrolling(letter);
		drawScribblesWhenSeen(letter);
	}, letter);

	const desktopOnly = gsap.matchMedia();
	desktopOnly.add('(min-width: 768px)', () => pinChapterLabelsWhileReading(letter));

	document.fonts.ready.then(() => ScrollTrigger.refresh());

	return () => {
		stopBoiling();
		desktopOnly.revert();
		letterAnimations.revert();
	};
}
