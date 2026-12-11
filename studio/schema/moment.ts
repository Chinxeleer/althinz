import { defineField, defineType } from 'sanity';
import { tileColors, tileShapes } from '../tile-options';

export const moment = defineType({
	name: 'moment',
	title: 'Moment',
	type: 'document',
	fields: [
		defineField({
			name: 'photo',
			title: 'Photo',
			type: 'image',
			description: 'A PNG with a transparent background sits on the tile like a sticker.',
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'caption',
			title: 'Caption',
			type: 'string',
			validation: (rule) => rule.required().max(60),
		}),
		defineField({
			name: 'date',
			title: 'Date',
			type: 'date',
			description: 'When it happened. Moments are shown in date order.',
		}),
		defineField({
			name: 'tileColor',
			title: 'Tile colour',
			type: 'string',
			options: { list: [...tileColors], layout: 'radio', direction: 'horizontal' },
			initialValue: 'crimson',
			validation: (rule) => rule.required(),
		}),
		defineField({
			name: 'tileShape',
			title: 'Tile shape',
			type: 'string',
			options: { list: tileShapes.map(({ title, value }) => ({ title, value })), layout: 'radio', direction: 'horizontal' },
			initialValue: 'portrait',
			validation: (rule) => rule.required(),
		}),
	],
	orderings: [{ title: 'Date, oldest first', name: 'dateAsc', by: [{ field: 'date', direction: 'asc' }] }],
	preview: {
		select: { title: 'caption', subtitle: 'date', media: 'photo' },
	},
});
