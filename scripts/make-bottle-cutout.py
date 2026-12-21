#!/usr/bin/env python3
"""Cutout the Mishkat bottle from public/images/mishkat-photo.jpg.

Produces transparent PNGs in public/images/:
  mishkat-cutout.png  full bottle + gold spray + marble pedestal
  mishkat-spray.png   top slice (gold spray head) - drops on in state 6
  mishkat-body.png    bottom slice (red body + pedestal)

Both slices share the full canvas width so they assemble exactly.
Method: gold-colour segmentation for the spray, warm-red segmentation
+ hole filling for the body, and the pedestal's own flattened-ellipse
silhouette (its marble is near-white, so it cannot be colour-keyed).
Requires: pillow, numpy, scipy.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public/images/mishkat-photo.jpg"
OUT = ROOT / "public/images"
SLICE_Y = 402  # just below the gold collar, at the red shoulder


def largest(mask: np.ndarray) -> np.ndarray:
    lab, n = ndimage.label(mask)
    if n == 0:
        return mask
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    return lab == (int(np.argmax(sizes)) + 1)


def main() -> None:
    im = Image.open(SRC).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]

    # Gold spray head (searched in its own neighbourhood)
    spray = np.zeros((h, w), bool)
    gold = (r > 75) & ((r - b) > 45) & ((g - b) > 12)
    spray[90:410, 400:680] = gold[90:410, 400:680]
    spray = ndimage.binary_fill_holes(largest(spray))
    spray = ndimage.binary_closing(spray, structure=np.ones((3, 3)))
    spray = ndimage.binary_fill_holes(spray)

    # Red body (warm saturated pixels; gold Arabic lettering becomes
    # interior holes and is filled, keeping its original colours)
    body = np.zeros((h, w), bool)
    warm = (r > 85) & ((r - b) > 32) & (a.max(axis=2) < 245)
    body[395:1262, 230:855] = warm[395:1262, 230:855]
    body = largest(body)
    body = ndimage.binary_closing(body, structure=np.ones((9, 9)))
    body = ndimage.binary_fill_holes(body)

    # Marble pedestal: flattened ellipse silhouette
    ped_img = Image.new("L", (w, h), 0)
    ImageDraw.Draw(ped_img).ellipse([42, 1214, 1028, 1408], fill=255)
    pedestal = np.asarray(ped_img) > 0

    mask = spray | body | pedestal
    alpha = np.clip(ndimage.distance_transform_edt(mask) / 2.5, 0, 1)

    ys, xs = np.where(mask)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    rgba = np.dstack([np.asarray(im), (alpha * 255).astype(np.uint8)])
    cutout = Image.fromarray(rgba[y0 : y1 + 1, x0 : x1 + 1], "RGBA")

    cutout.save(OUT / "mishkat-cutout.png")
    cutout.crop((0, 0, cutout.size[0], SLICE_Y - y0)).save(OUT / "mishkat-spray.png")
    cutout.crop((0, SLICE_Y - y0, cutout.size[0], cutout.size[1])).save(
        OUT / "mishkat-body.png"
    )
    print("wrote", cutout.size, "crop origin", x0, y0)


if __name__ == "__main__":
    main()
