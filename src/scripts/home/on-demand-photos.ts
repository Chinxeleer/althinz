import { smoothScrollViewport } from '../smooth-scroll';

const WAITING_PHOTOS = 'img[data-on-demand-srcset]';
const LOAD_WITHIN_ONE_SCREEN_OF_VIEW = '100% 50%';

function loadPhoto(photo: HTMLImageElement) {
	photo.srcset = photo.dataset.onDemandSrcset!;
	photo.src = photo.dataset.onDemandSrc!;
	delete photo.dataset.onDemandSrcset;
	delete photo.dataset.onDemandSrc;
}

export function loadPhotosNow(container: HTMLElement) {
	container.querySelectorAll<HTMLImageElement>(WAITING_PHOTOS).forEach(loadPhoto);
}

export function loadPhotosAsTheyNearTheScreen(container: HTMLElement) {
	const watchedPhotos = new WeakSet<Element>();
	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				observer.unobserve(entry.target);
				loadPhoto(entry.target as HTMLImageElement);
			}
		},
		{ root: smoothScrollViewport(), rootMargin: LOAD_WITHIN_ONE_SCREEN_OF_VIEW },
	);

	function watchNewPhotos() {
		for (const photo of container.querySelectorAll<HTMLImageElement>(WAITING_PHOTOS)) {
			if (watchedPhotos.has(photo) || photo.closest('[data-intro-loader]')) continue;
			watchedPhotos.add(photo);
			observer.observe(photo);
		}
	}

	watchNewPhotos();
	return { watchNewPhotos, stopWatching: () => observer.disconnect() };
}
