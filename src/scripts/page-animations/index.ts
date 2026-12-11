import { animateHomePage } from './home';
import { animateAboutPage } from './about';
import type { PageAnimation, PageArrival, StopPageAnimations } from './types';

const animationsByPageName: Record<string, PageAnimation> = {
	home: animateHomePage,
	about: animateAboutPage,
};

let stopCurrentPageAnimations: StopPageAnimations | undefined;

export function animatePageEntrance(pageName: string, page: HTMLElement, arrival: PageArrival) {
	stopCurrentPageAnimations = animationsByPageName[pageName]?.(page, arrival) ?? undefined;
}

export function stopPageAnimations() {
	stopCurrentPageAnimations?.();
	stopCurrentPageAnimations = undefined;
}
