"""Rebuild mishkat-cap.png with the photo's true cylinder silhouette.

The original cutout thresholded the black cylinder at mx<80, losing its
lighter gray edge pixels. The cylinder came out ~12px/side narrower than
the gold rim/collar, so the gold bands looked like wings sticking out
beyond the cap. This rebuild includes the neutral gray edge gradient,
then smooths the per-row width profile (median) to clip any decor-arc
spikes while keeping the rim's real width. Canvas geometry (993x236,
photo offset dx=44, dy=122) is unchanged so animation assembly is intact.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/images"
DX, DY = 44, 122          # photo coords = cutout coords + (DX, DY)
CW, CH = 993, 236         # cap canvas size (unchanged)

im = Image.open(OUT / "mishkat-photo.jpg").convert("RGB")
a = np.asarray(im).astype(np.int16)
h, w, _ = a.shape
r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]
mx = a.max(axis=2); mn = a.min(axis=2)

rect = np.zeros((h, w), bool); rect[95:360, 410:675] = True
dark = mx < 110
gray_edge = (mx < 185) & ((mx - mn) < 45)
gold = (r > 110) & ((r - b) > 45) & ((g - b) > 10)
mask = rect & (dark | gray_edge | gold)

lab, n = ndimage.label(mask)
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
mask = lab == (int(np.argmax(sizes)) + 1)
mask = ndimage.binary_fill_holes(mask)
mask = ndimage.binary_closing(mask, structure=np.ones((3, 3)))
mask = ndimage.binary_fill_holes(mask)

# Smooth per-row width profile: clip each row to median-filtered bounds.
ys, xs = np.where(mask)
y0, y1 = int(ys.min()), int(ys.max())
los = np.full(y1 - y0 + 1, -1); his = np.full(y1 - y0 + 1, -1)
for i, y in enumerate(range(y0, y1 + 1)):
    row = np.where(mask[y])[0]
    if len(row): los[i], his[i] = int(row.min()), int(row.max())
def med(v, k=21):
    out = v.copy()
    half = k // 2
    for i in range(len(v)):
        seg = v[max(0, i - half): i + half + 1]
        seg = seg[seg >= 0]
        if len(seg): out[i] = int(np.median(seg))
    return out
los_s, his_s = med(los), med(his)
for i, y in enumerate(range(y0, y1 + 1)):
    if los_s[i] >= 0:
        keep = np.zeros(w, bool); keep[los_s[i]: his_s[i] + 1] = True
        mask[y] &= keep
mask = ndimage.binary_closing(mask, structure=np.ones((3, 3)))
mask = ndimage.binary_fill_holes(mask)
lab, n = ndimage.label(mask)
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
mask = lab == (int(np.argmax(sizes)) + 1)

alpha = np.clip(ndimage.distance_transform_edt(mask) / 2.5, 0, 1)
rgba = np.dstack([np.asarray(im), (alpha * 255).astype(np.uint8)])
cap = Image.fromarray(rgba[DY: DY + CH, DX: DX + CW], "RGBA")
cap.save(OUT / "mishkat-cap.png")
print("saved mishkat-cap.png", cap.size)

am = np.asarray(cap)[:, :, 3] > 10
for y in [5, 15, 25, 60, 120, 180, 205, 220, 233]:
    xs = np.where(am[y])[0]
    if len(xs): print(f" row {y}: x {int(xs.min())}-{int(xs.max())} w {int(xs.max()-xs.min()+1)}")
