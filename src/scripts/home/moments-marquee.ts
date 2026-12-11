import { gsap } from 'gsap';

const PIXELS_PER_SECOND = 20;

export function createMomentsMarquee(track: HTMLElement) {
	const originalMoments = [...track.children] as HTMLElement[];
	if (originalMoments.length === 0) {
		return { moments: () => [], startDrifting: () => {}, stopDrifting: () => {}, remeasureAfterResize: () => {} };
	}
	const setTrackX = gsap.quickSetter(track, 'x', 'px');
	let loopWidth = 0;
	let offset = 0;

	function appendCopyOfMoments() {
		for (const moment of originalMoments) {
			const copy = moment.cloneNode(true) as HTMLElement;
			copy.removeAttribute('data-middle-moment');
			copy.setAttribute('aria-hidden', 'true');
			track.appendChild(copy);
		}
	}

	function measureLoop() {
		if (track.children.length === originalMoments.length) appendCopyOfMoments();
		const firstCopy = track.children[originalMoments.length] as HTMLElement;
		loopWidth = firstCopy.offsetLeft - originalMoments[0].offsetLeft;
		while (track.scrollWidth < loopWidth + window.innerWidth) appendCopyOfMoments();
	}

	function wrapOffsetIntoLoop() {
		offset = (offset % loopWidth) - loopWidth;
		if (offset <= -loopWidth) offset += loopWidth;
		setTrackX(offset);
	}

	function centerMiddleMoment() {
		const middle = track.querySelector<HTMLElement>('[data-middle-moment]') ?? originalMoments[0];
		offset = window.innerWidth / 2 - (middle.offsetLeft + middle.offsetWidth / 2);
		wrapOffsetIntoLoop();
	}

	function driftLeft(_time: number, deltaTime: number) {
		offset -= (PIXELS_PER_SECOND * deltaTime) / 1000;
		if (offset <= -loopWidth) offset += loopWidth;
		setTrackX(offset);
	}

	function remeasureAfterResize() {
		measureLoop();
		wrapOffsetIntoLoop();
	}

	measureLoop();
	centerMiddleMoment();

	return {
		moments: () => [...track.children] as HTMLElement[],
		startDrifting: () => gsap.ticker.add(driftLeft),
		stopDrifting: () => gsap.ticker.remove(driftLeft),
		remeasureAfterResize,
	};
}
