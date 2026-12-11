import sys
import numpy as np
from PIL import Image, ImageFilter

NEUTRAL_SPREAD = 14
BRIGHTNESS_MARGIN = 16

def grow_within(seed, allowed):
    region = seed & allowed
    while True:
        grown = region.copy()
        grown[1:] |= region[:-1]; grown[:-1] |= region[1:]
        grown[:, 1:] |= region[:, :-1]; grown[:, :-1] |= region[:, 1:]
        grown &= allowed
        if (grown == region).all():
            return region
        region = grown

def label_regions(mask):
    labels = np.zeros(mask.shape, dtype=np.int32)
    remaining = mask.copy()
    count = 0
    while remaining.any():
        y, x = np.argwhere(remaining)[0]
        seed = np.zeros_like(mask); seed[y, x] = True
        region = grow_within(seed, remaining)
        count += 1
        labels[region] = count
        remaining &= ~region
    return labels, count

def background_candidates(rgb):
    border = np.concatenate([rgb[:3].reshape(-1, 3), rgb[-3:].reshape(-1, 3), rgb[:, :3].reshape(-1, 3), rgb[:, -3:].reshape(-1, 3)])
    border_brightness = border.mean(axis=1)
    low = np.percentile(border_brightness, 2) - BRIGHTNESS_MARGIN
    high = np.percentile(border_brightness, 98) + BRIGHTNESS_MARGIN
    brightness = rgb.mean(axis=2)
    spread = rgb.max(axis=2) - rgb.min(axis=2)
    checker_levels = np.percentile(border_brightness, [5, 95])
    return (spread <= NEUTRAL_SPREAD) & (brightness >= low) & (brightness <= high), brightness, checker_levels

def enclosed_checkerboard_holes(candidates, background, brightness, checker_levels, min_area):
    holes = np.zeros_like(background)
    enclosed = candidates & ~background
    labels, count = label_regions(enclosed)
    for region_id in range(1, count + 1):
        region = labels == region_id
        if region.sum() < min_area:
            continue
        values = brightness[region]
        near_dark = np.abs(values - checker_levels[0]) <= 8
        near_light = np.abs(values - checker_levels[1]) <= 8
        if (near_dark | near_light).mean() > 0.85 and min(near_dark.mean(), near_light.mean()) > 0.2:
            holes |= region
    return holes

def cut_out(source, destination, clear_enclosed_checkerboard=False):
    image = Image.open(source).convert('RGB')
    rgb = np.asarray(image).astype(int)
    candidates, brightness, checker_levels = background_candidates(rgb)
    border = np.zeros_like(candidates); border[0] = border[-1] = True; border[:, 0] = border[:, -1] = True
    background = grow_within(border, candidates)
    if clear_enclosed_checkerboard:
        background |= enclosed_checkerboard_holes(candidates, background, brightness, checker_levels, min_area=0.002 * candidates.size)
    subject = ~background
    alpha = Image.fromarray((subject * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    cutout = image.convert('RGBA'); cutout.putalpha(alpha)
    ys, xs = np.nonzero(np.asarray(alpha) > 20)
    pad = int(0.04 * max(image.size))
    cutout = cutout.crop((max(xs.min() - pad, 0), max(ys.min() - pad, 0), min(xs.max() + pad, image.width), min(ys.max() + pad, image.height)))
    cutout.save(destination, optimize=True)
    print(f'{destination.split("/")[-1]:28} {cutout.width}x{cutout.height}  subject={subject.mean():.0%}')

if __name__ == '__main__':
    cut_out(sys.argv[1], sys.argv[2], clear_enclosed_checkerboard='--clear-enclosed-checkerboard' in sys.argv)
