const MEASURING_FONT_SIZE = 100;

export function fitTextToWidth(text: HTMLElement, targetWidth: number) {
	text.style.fontSize = `${MEASURING_FONT_SIZE}px`;
	const measuredWidth = text.getBoundingClientRect().width;
	text.style.fontSize = `${Math.floor((MEASURING_FONT_SIZE * targetWidth) / measuredWidth * 100) / 100}px`;
}

export function fitTitleToItsFrame(title: HTMLElement) {
	const frame = title.parentElement!;
	const frameStyle = getComputedStyle(frame);
	const contentWidth = frame.clientWidth - parseFloat(frameStyle.paddingLeft) - parseFloat(frameStyle.paddingRight);
	fitTextToWidth(title, contentWidth);
}
