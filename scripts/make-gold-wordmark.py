"""Key the white background out of the gold 3MEEM lettering artwork.

Border-connected near-white becomes transparent (enclosed specular
highlights inside the gold letters stay opaque); light fringe is unmixed
against white. Output cropped to the letters bbox:
public/images/wordmark-gold.png (transparent).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = sys.argv[1] if len(sys.argv) > 1 else "/tmp/arena-coding-uploads/WhatsApp Image 2026-12-28 at 4.53.20 PM.jpeg"
OUT = Path(__file__).resolve().parent.parent / "public/images/wordmark-gold.png"

im = Image.open(SRC).convert("RGB")
print("source", im.size)
a = np.array(im).astype(np.float64)
mn = a.min(axis=2); mx = a.max(axis=2)
white = (mn > 232) & ((mx - mn) < 32)
lab, n = ndimage.label(white)
border_ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border_ids))

alpha = np.full(mn.shape, 255.0); alpha[bg] = 0.0
ring = ndimage.binary_dilation(bg, iterations=3) & ~bg & (mn > 170)
aw = np.clip((255.0 - mn - 8.0) / 38.0, 0.05, 1.0)
rgb = a.copy(); sel = ring & (aw < 1.0)
alpha[sel] = aw[sel] * 255.0
rgb[sel] = np.clip(255.0 - (255.0 - a[sel]) / aw[sel][:, None], 0, 255)

out = np.dstack([rgb, alpha]).round().clip(0, 255).astype(np.uint8)
img = Image.fromarray(out, "RGBA")
ys, xs = np.where(alpha > 8)
pad = 10
box = (max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad),
       min(img.size[0], int(xs.max()) + pad + 1), min(img.size[1], int(ys.max()) + pad + 1))
img = img.crop(box)
img.save(OUT)
print(f"saved {OUT} size={img.size} aspect={img.size[0]/img.size[1]:.3f}")
