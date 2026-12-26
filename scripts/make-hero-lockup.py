"""Key the white background out of the supplied 3MEEM/MISHKAT lockup artwork.

Border-connected near-white becomes transparent; large compact enclosed
white regions (the bottle outline's interior) are punched too, while small
specular highlights inside the solid gold cap stay opaque. A light fringe
band is unmixed against white. Output cropped to the artwork bbox:
public/images/hero-lockup.png (transparent).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = sys.argv[1] if len(sys.argv) > 1 else "/tmp/arena-coding-uploads/WhatsApp Image 2026-12-26 at 11.01.06 PM.jpeg"
OUT = Path(__file__).resolve().parent.parent / "public/images/hero-lockup.png"

im = Image.open(SRC).convert("RGB")
a = np.array(im).astype(np.float64)
mn = a.min(axis=2); mx = a.max(axis=2)
white = (mn > 232) & ((mx - mn) < 32)

lab, n = ndimage.label(white)
border_ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border_ids))
punched = bg.copy()
for i, sl in enumerate(ndimage.find_objects(lab), 1):
    if i in border_ids: continue
    m = lab[sl] == i; size = int(m.sum())
    hh = sl[0].stop - sl[0].start; ww = sl[1].stop - sl[1].start
    if size > 4000 and size / float(ww * hh) > 0.45:  # bottle interior etc.
        punched[sl][m] = True
        print(f"punched enclosed white component {i}: {size}px")

alpha = np.full(mn.shape, 255.0)
alpha[punched] = 0.0
# Unmix light fringe just outside punched areas.
ring = ndimage.binary_dilation(punched, iterations=3) & ~punched & (mn > 170)
aw = np.clip((255.0 - mn - 8.0) / 38.0, 0.05, 1.0)
rgb = a.copy()
sel = ring & (aw < 1.0)
alpha[sel] = aw[sel] * 255.0
rgb[sel] = np.clip(255.0 - (255.0 - a[sel]) / aw[sel][:, None], 0, 255)

out = np.dstack([rgb, alpha]).round().clip(0, 255).astype(np.uint8)
img = Image.fromarray(out, "RGBA")
ys, xs = np.where(alpha > 8)
pad = 12
box = (max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad),
       min(img.size[0], int(xs.max()) + pad + 1), min(img.size[1], int(ys.max()) + pad + 1))
img = img.crop(box)
img.save(OUT)
print(f"saved {OUT} size={img.size} aspect={img.size[0]/img.size[1]:.3f}")
