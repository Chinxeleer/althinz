export const tileColors = [
	{ title: 'Classic Crimson', value: 'crimson' },
	{ title: 'Canary Yellow', value: 'canary' },
	{ title: 'Coffee Bean', value: 'coffee' },
	{ title: 'Forest Green', value: 'forest' },
] as const;

export const tileShapes = [
	{ title: 'Square', value: 'square', heightToWidthRatio: 1 },
	{ title: 'Portrait', value: 'portrait', heightToWidthRatio: 1.3 },
	{ title: 'Tall', value: 'tall', heightToWidthRatio: 1.45 },
	{ title: 'Landscape', value: 'landscape', heightToWidthRatio: 0.75 },
	{ title: 'Wide', value: 'wide', heightToWidthRatio: 0.66 },
] as const;

export type TileColor = (typeof tileColors)[number]['value'];
export type TileShape = (typeof tileShapes)[number]['value'];
