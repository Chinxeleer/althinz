import sys
import numpy as np
from PIL import Image, ImageFilter

source, destination = sys.argv[1], sys.argv[2]
image = Image.open(source).convert('RGB')
rgb = np.asarray(image).astype(int)
gray = rgb.mean(axis=2)
height, width = gray.shape

row = gray[2, :]
edges = np.nonzero(np.abs(np.diff(row)) > 6)[0]
cell = int(np.median(np.diff(edges)))
offset_x = edges[0] + 1 - cell * ((edges[0] + 1) // cell)
column = gray[:, 2]
edges_y = np.nonzero(np.abs(np.diff(column)) > 6)[0]
offset_y = edges_y[0] + 1 - cell * ((edges_y[0] + 1) // cell)

ys, xs = np.mgrid[0:height, 0:width]
parity = (((xs - offset_x) // cell) + ((ys - offset_y) // cell)) % 2
border = np.zeros_like(gray, dtype=bool); border[:4] = border[-4:] = True; border[:, :4] = border[:, -4:] = True
level_a = np.median(gray[border & (parity == 0)])
level_b = np.median(gray[border & (parity == 1)])
expected = np.where(parity == 0, level_a, level_b)
spread = rgb.max(axis=2) - rgb.min(axis=2)
background = ((np.abs(gray - level_a) <= 2.5) | (np.abs(gray - level_b) <= 2.5)) & (spread <= 5)

subject = ~background
subject_image = Image.fromarray((subject * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5))
mask = np.asarray(subject_image) > 127

from collections import deque
labels = np.zeros(mask.shape, dtype=np.int32); sizes = {}; current = 0
for y0, x0 in zip(*np.nonzero(mask)):
    if labels[y0, x0]: continue
    current += 1; queue = deque([(y0, x0)]); labels[y0, x0] = current; count = 0
    while queue:
        y, x = queue.popleft(); count += 1
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < height and 0 <= nx < width and mask[ny, nx] and not labels[ny, nx]:
                labels[ny, nx] = current; queue.append((ny, nx))
    sizes[current] = count
largest = labels == max(sizes, key=sizes.get)

outside = np.zeros_like(largest); queue = deque()
for y in range(height):
    for x in (0, width - 1):
        if not largest[y, x] and not outside[y, x]: outside[y, x] = True; queue.append((y, x))
for x in range(width):
    for y in (0, height - 1):
        if not largest[y, x] and not outside[y, x]: outside[y, x] = True; queue.append((y, x))
while queue:
    y, x = queue.popleft()
    for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= ny < height and 0 <= nx < width and not largest[ny, nx] and not outside[ny, nx]:
            outside[ny, nx] = True; queue.append((ny, nx))
solid = ~outside
smoothed = Image.fromarray((solid * 255).astype(np.uint8))
smoothed = smoothed.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9))
smoothed = smoothed.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
smoothed = smoothed.filter(ImageFilter.GaussianBlur(3))
solid = np.asarray(smoothed) > 128

alpha = Image.fromarray((solid * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
cutout = image.convert('RGBA'); cutout.putalpha(alpha)
ys2, xs2 = np.nonzero(solid)
pad = int(0.04 * max(width, height))
cutout = cutout.crop((max(xs2.min() - pad, 0), max(ys2.min() - pad, 0), min(xs2.max() + pad, width), min(ys2.max() + pad, height)))
cutout.save(destination, optimize=True)
print(f'cell={cell} levels={level_a:.0f}/{level_b:.0f} subject={solid.mean():.0%} size={cutout.size}')
