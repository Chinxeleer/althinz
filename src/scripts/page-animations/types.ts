export type PageArrival = 'first-load' | 'transition';

export type StopPageAnimations = () => void;

export type PageAnimation = (page: HTMLElement, arrival: PageArrival) => StopPageAnimations | void;
