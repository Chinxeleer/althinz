import { gsap } from 'gsap';
import { studioEase } from '../studio-ease';
import { fitTextToWidth } from './fit-text-to-width';

export function isFreshVisit() {
	const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
	if (navigation?.type === 'reload' || !document.referrer) return true;
	try {
		return new URL(document.referrer).origin !== window.location.origin;
	} catch {
		return true;
	}
}

const LONGEST_IMAGE_WAIT_MS = 3000;

function waitForImagesToLoad(container: HTMLElement) {
	const unloaded = [...container.querySelectorAll('img')].filter((image) => !image.complete);
	const allLoaded = Promise.all(
		unloaded.map((image) => new Promise((resolve) => {
			image.addEventListener('load', resolve, { once: true });
			image.addEventListener('error', resolve, { once: true });
		})),
	);
	const giveUp = new Promise((resolve) => setTimeout(resolve, LONGEST_IMAGE_WAIT_MS));
	return Promise.race([allLoaded, giveUp]);
}

function getLoaderParts(loader: HTMLElement) {
	return {
		strip: loader.querySelector<HTMLElement>('[data-intro-strip]')!,
		thumbnails: loader.querySelectorAll<HTMLElement>('[data-intro-thumbnail]'),
		plate: loader.querySelector<HTMLElement>('[data-intro-plate]')!,
		name: loader.querySelector<HTMLElement>('[data-intro-name]')!,
		fill: loader.querySelector<HTMLElement>('[data-intro-fill]')!,
		loveNote: loader.querySelector<HTMLElement>('[data-intro-love-note]')!,
	};
}

async function wipeInThumbnailsOneByOne(thumbnails: NodeListOf<HTMLElement>) {
	await gsap.to(thumbnails, {
		clipPath: 'inset(0 0% 0 0)',
		duration: 0.45,
		ease: studioEase,
		stagger: 0.06,
		delay: 0.15,
	});
	await gsap.delayedCall(0.25, () => {});
}

function placePlateOverStrip(plate: HTMLElement, name: HTMLElement, loveNote: HTMLElement, strip: HTMLElement) {
	const stripBox = strip.getBoundingClientRect();
	fitTextToWidth(name, stripBox.width);
	const plateHeight = Math.max(stripBox.height, name.getBoundingClientRect().height);
	gsap.set(plate, {
		left: stripBox.left,
		top: stripBox.top + stripBox.height / 2 - plateHeight / 2,
		width: stripBox.width,
		height: plateHeight,
		autoAlpha: 1,
	});
	gsap.set(loveNote, { fontSize: plateHeight * 0.55 });
}

async function holdSoLoveNoteCanBeRead() {
	await gsap.delayedCall(1.1, () => {});
}

async function coverStripWithFill(fill: HTMLElement, strip: HTMLElement, name: HTMLElement) {
	await gsap.to(fill, { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: studioEase, delay: 0.02 });
	gsap.set(strip, { autoAlpha: 0 });
	gsap.set(name, { autoAlpha: 1 });
}

async function wipeFillAwayToRevealName(fill: HTMLElement) {
	await gsap.to(fill, { clipPath: 'inset(0 0 0 100%)', duration: 0.55, ease: studioEase, delay: 0.07 });
}

async function flyNameOntoHeroTitle(plate: HTMLElement, name: HTMLElement, heroTitle: HTMLElement) {
	const plateBox = plate.getBoundingClientRect();
	const nameBox = name.getBoundingClientRect();
	const titleBox = heroTitle.getBoundingClientRect();
	const scale = titleBox.width / nameBox.width;

	await gsap.to(plate, {
		x: titleBox.left - plateBox.left - (nameBox.left - plateBox.left) * scale,
		y: titleBox.top - plateBox.top - (nameBox.top - plateBox.top) * scale,
		scale,
		transformOrigin: 'top left',
		duration: 0.95,
		ease: studioEase,
	});
}

export async function playIntroLoader(loader: HTMLElement, heroTitle: HTMLElement) {
	const { strip, thumbnails, plate, name, fill, loveNote } = getLoaderParts(loader);

	await waitForImagesToLoad(strip);

	await wipeInThumbnailsOneByOne(thumbnails);
	placePlateOverStrip(plate, name, loveNote, strip);
	await coverStripWithFill(fill, strip, name);
	await holdSoLoveNoteCanBeRead();
	await wipeFillAwayToRevealName(fill);
	gsap.set(loader, { backgroundColor: 'transparent' });
	await flyNameOntoHeroTitle(plate, name, heroTitle);
}

export function fadeOutIntroLoader(loader: HTMLElement, delay: number) {
	return gsap.to(loader, { autoAlpha: 0, duration: 0.25, delay, onComplete: () => loader.remove() });
}
