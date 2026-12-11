import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

export const studioEase = CustomEase.create('studio', 'M0,0 C0.7,0 0.2,1 1,1');
