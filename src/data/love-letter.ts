import type { ImageMetadata } from 'astro';
import cheerPomPoms from '../assets/images/cutouts/cheer-pom-poms.png';
import darkRedRose from '../assets/images/cutouts/dark-red-rose.png';
import favouritePerson from '../assets/images/cutouts/favourite-person.png';
import heartHands from '../assets/images/cutouts/heart-hands.png';
import holyBible from '../assets/images/cutouts/holy-bible.png';
import lipstickKiss from '../assets/images/cutouts/lipstick-kiss.png';
import lunchBar from '../assets/images/cutouts/lunch-bar.png';
import paperPlane from '../assets/images/cutouts/paper-plane.png';
import prayingHands from '../assets/images/cutouts/praying-hands.png';
import proudOfYouBubble from '../assets/images/cutouts/proud-of-you-bubble.png';
import redRoseHeart from '../assets/images/cutouts/red-rose-heart.png';
import runningShoe from '../assets/images/cutouts/running-shoe.png';
import smileyFace from '../assets/images/cutouts/smiley-face.png';
import stethoscope from '../assets/images/cutouts/stethoscope.png';
import sunflower from '../assets/images/cutouts/sunflower.png';
import whitewallWheel from '../assets/images/cutouts/whitewall-wheel.png';
import yellowHibiscus from '../assets/images/cutouts/yellow-hibiscus.png';

export type LetterSegment = string | { highlight: string };
export type ChapterPalette = 'ghost' | 'canary' | 'forest' | 'coffee' | 'crimson';

export interface LetterSticker {
	image: ImageMetadata;
	side: 'left' | 'right';
	top: string;
	width: string;
	tilt: number;
	taped?: boolean;
}

export interface LetterChapter {
	label: string;
	palette: ChapterPalette;
	paragraphs: LetterSegment[][];
	stickers: LetterSticker[];
}

export const letterSender = 'Lala';

export const letterChapters: LetterChapter[] = [
	{
		label: 'Today is your day',
		palette: 'ghost',
		paragraphs: [
			[
				'Today is your day, so before anything else, congratulations, my love. ',
				{ highlight: 'Second degree, done.' },
				' You walked through a year that tried to take you out, and God did a thing. You sat in that final stretch with a thousand flashcards, and you still finished so well. ',
				{ highlight: 'I am so proud of you Thinz.' },
			],
		],
		stickers: [
			{ image: sunflower, side: 'right', top: '8%', width: 'clamp(100px, 12vw, 190px)', tilt: 8 },
			{ image: proudOfYouBubble, side: 'left', top: '62%', width: 'clamp(100px, 12vw, 190px)', tilt: -10, taped: true },
		],
	},
	{
		label: 'What I see',
		palette: 'canary',
		paragraphs: [
			[
				'Let me tell you what I see when I look at you. I see someone who runs a 10Km race, the half marathon, and wins a medal because you were in the top thirty in Johannesburg woman’s race, (“Hello”) and still told me “Thank you for encouraging me,” when you were the one running. I see someone who stands in front of a room and does hard things. Fitness, exams, difficult weeks and even goes on to orphanages and help the less privileged children. I see a Zulu woman from Newcastle with ',
				{ highlight: 'dimples that undo me every time she smiles' },
				' and a mind, so smart and intelligent yet sees through people kindly. I see a first born who carries everyone and still has room to find my earbud, write me a checklist for my graduation, and remember that I like Lunch Bars. I see someone with a very big heart, you once wrote that you saw your emotions as fragile. ',
				{ highlight: 'They are not Thinz.' },
				' They are the reason people open up to you.',
			],
		],
		stickers: [
			{ image: runningShoe, side: 'right', top: '5%', width: 'clamp(110px, 13vw, 200px)', tilt: -8 },
			{ image: heartHands, side: 'left', top: '34%', width: 'clamp(100px, 12vw, 190px)', tilt: -7 },
			{ image: smileyFace, side: 'right', top: '48%', width: 'clamp(80px, 9vw, 140px)', tilt: 12, taped: true },
			{ image: lunchBar, side: 'left', top: '76%', width: 'clamp(110px, 13vw, 200px)', tilt: -14 },
		],
	},
	{
		label: 'What you do to people',
		palette: 'forest',
		paragraphs: [
			[
				'You don’t fully know what you do to people. I’ve watched it. ',
				{ highlight: 'You walk into a room and someone feels seen.' },
				' Someone gets prayed for, someone gets hope, someone remembers God is not far and leave feeling encouraged. You change lives the way you do everything, quietly and completely.',
			],
		],
		stickers: [
			{ image: holyBible, side: 'right', top: '8%', width: 'clamp(90px, 11vw, 170px)', tilt: 9 },
			{ image: prayingHands, side: 'left', top: '68%', width: 'clamp(90px, 11vw, 170px)', tilt: -8 },
		],
	},
	{
		label: 'Words matter',
		palette: 'crimson',
		paragraphs: [
			[
				'So here is what I want to speak over you, because you taught me that words matter. You are not a girl who got lucky to be here. ',
				{ highlight: 'You were made for rooms bigger than the ones you’ve been in.' },
				' The medicine you’ve been asking God about, the clinics, the hands that will heal, the families you want to protect and advocating for people, dream it all bigger than you’re allowed to say out loud.',
			],
		],
		stickers: [
			{ image: yellowHibiscus, side: 'left', top: '50%', width: 'clamp(100px, 12vw, 190px)', tilt: -12 },
			{ image: stethoscope, side: 'right', top: '18%', width: 'clamp(90px, 10vw, 160px)', tilt: 10 },
		],
	},
	{
		label: 'The dreams are bigger',
		palette: 'coffee',
		paragraphs: [
			[
				'You told me yourself that “…the dreams are bigger.” They are, so ',
				{ highlight: 'Fly high, Thinz.' },
				' I can’t wait for what God has in store for you after this. Don’t shrink for a single person, including me. If I’m ever the reason you play small, say so and I will repent. ',
				{ highlight: 'I am your biggest cheerleader' },
				' and I am rooting for you lala.',
			],
		],
		stickers: [
			{ image: paperPlane, side: 'right', top: '4%', width: 'clamp(110px, 13vw, 210px)', tilt: -12 },
			{ image: cheerPomPoms, side: 'left', top: '58%', width: 'clamp(110px, 13vw, 200px)', tilt: 6 },
		],
	},
	{
		label: 'Loved',
		palette: 'ghost',
		paragraphs: [
			[
				'You are God’s daughter first and He’s your Father, you pray and rooms change and my Blessing always.',
			],
			[
				{ highlight: 'You are loved by God,' },
				' by your mom, Elihle, by me, and by every person you’ve quietly lifted along the way.',
			],
		],
		stickers: [
			{ image: redRoseHeart, side: 'left', top: '66%', width: 'clamp(100px, 12vw, 190px)', tilt: -6 },
			{ image: darkRedRose, side: 'right', top: '50%', width: 'clamp(90px, 12vw, 170px)', tilt: 11 },
		],
	},
];

export const openingSticker: LetterSticker = { image: favouritePerson, side: 'right', top: '64%', width: 'clamp(100px, 12vw, 190px)', tilt: 7, taped: true };

export const signOffStickers: LetterSticker[] = [
	{ image: whitewallWheel, side: 'left', top: '14%', width: 'clamp(100px, 12vw, 180px)', tilt: -10 },
	{ image: lipstickKiss, side: 'right', top: '52%', width: 'clamp(100px, 12vw, 190px)', tilt: -14 },
];
