"""Hero artwork: gold bottle (extracted from the previous lockup) above
the gold 3MEEM letters. Transparent PNG: public/images/hero-gold.png.
The bottle is pasted first so the letters overlap its outline base,
exactly like the original supplied lockup composition (no MISHKAT)."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
lock = Image.open(ROOT / "public/images/hero-lockup.png").convert("RGBA")
word = Image.open(ROOT / "public/images/wordmark-gold.png").convert("RGBA")
a = np.array(lock).astype(int)
alpha, r, b = a[:, :, 3], a[:, :, 0], a[:, :, 2]
# Bottle area of the lockup: above the letter tops. Keep gold cap/outline
# fragments; drop dark-green letter pixels intruding at the crop bottom.
y0r, y1r, x0r, x1r = 4, 142, 298, 478
crop = lock.crop((x0r, y0r, x1r, y1r))
ca = np.array(crop).astype(int)
green = (ca[:, :, 0] < 95) & (ca[:, :, 1] > ca[:, :, 0] + 5) & (ca[:, :, 1] > 35) & (ca[:, :, 2] < 110)
ca[green, 3] = 0
lab, n = ndimage.label(ca[:, :, 3] > 10)
if n > 1:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, sz in enumerate(sizes) if sz >= 12])
    ca[:, :, 3] = np.where(keep, ca[:, :, 3], 0)
ys, xs = np.where(ca[:, :, 3] > 10)
pad = 6
ca = ca[max(0, int(ys.min())-pad): int(ys.max())+pad+1, max(0, int(xs.min())-pad): int(xs.max())+pad+1]
print("bottle crop trimmed:", ca.shape)
bottle = Image.fromarray(ca.astype(np.uint8), "RGBA")
bw = 150
bottle = bottle.resize((bw, round(bottle.size[1] * bw / bottle.size[0])), Image.LANCZOS)

W = word.size[0] + 32
H = 16 + bottle.size[1] + word.size[1] - 26 + 16
canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
canvas.alpha_composite(bottle, ((W - bw) // 2, 16))
canvas.alpha_composite(word, (16, 16 + bottle.size[1] - 26))
out = ROOT / "public/images/hero-gold.png"
canvas.save(out)
print(f"saved {out} size={canvas.size} aspect={canvas.size[0]/canvas.size[1]:.3f} bottle={bottle.size}")
