import { sanityClient } from 'sanity:client';
import { defineQuery } from 'groq';
import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';
import { tileShapes, type TileColor, type TileShape } from '../../studio/tile-options';

export interface Moment {
	id: string;
	caption: string;
	date?: string;
	photo: SanityImageSource;
	tileColor: TileColor;
	heightToWidthRatio: number;
}

interface MomentDocument {
	_id: string;
	caption: string;
	date?: string;
	photo: SanityImageSource;
	tileColor?: TileColor;
	tileShape?: TileShape;
}

const MOMENTS_QUERY = defineQuery(`
	*[_type == "moment" && defined(photo.asset)] | order(coalesce(date, _createdAt) asc) {
		_id, caption, date, photo, tileColor, tileShape
	}
`);

const imageUrls = createImageUrlBuilder(sanityClient);

function formatMomentDate(isoDate: string) {
	return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(isoDate));
}

function heightToWidthRatioOf(shape: TileShape | undefined) {
	return tileShapes.find((tileShape) => tileShape.value === shape)?.heightToWidthRatio ?? 1.3;
}

export async function getMoments(): Promise<Moment[]> {
	const documents = await sanityClient.fetch<MomentDocument[]>(MOMENTS_QUERY);
	return documents.map((document) => ({
		id: document._id,
		caption: document.caption,
		date: document.date ? formatMomentDate(document.date) : undefined,
		photo: document.photo,
		tileColor: document.tileColor ?? 'crimson',
		heightToWidthRatio: heightToWidthRatioOf(document.tileShape),
	}));
}

export function photoUrl(photo: SanityImageSource, width: number) {
	return imageUrls.image(photo).width(width).auto('format').url();
}
