"""Hero artwork per the supplied photo design: dark-green serif 3MEEM with
the gold bottle above and the gold flourish+drop below — no MISHKAT band.

v3 (per user): pump removed from the hero bottle — the original gold cap
bottle outline from the lockup is restored exactly as supplied.
v2 fix retained:
- The 3MEEM letters actually end at lockup y289 (the "3" lower curl lowest),
  but v1 cropped the top band at y272, slicing the bottom off the "3".
  Crop now ends at y294 (MISHKAT starts at y300).

Source: public/images/hero-lockup.png (775x443).
Output: public/images/hero-green.png (transparent)."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
lock = Image.open(ROOT / "public/images/hero-lockup.png").convert("RGBA")

# Bottle + 3MEEM letters. Letters end y289; keep 5px margin, stop before
# the MISHKAT band (starts y300). Width trimmed as before.
top = lock.crop((6, 0, 769, 294)).copy()  # 763x294, lockup x offset = +6

# Original gold cap bottle outline stays as supplied (pump removed per user).
pad_top = 14

# Flourish + drop: keep only the main swash+drop piece.
fl = lock.crop((6, 360, 769, 433)).copy()
fa = np.array(fl)[:, :, 3] > 10
lab, n = ndimage.label(fa)
if n > 1:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = lab == (int(np.argmax(sizes)) + 1)
    arr = np.array(fl)
    arr[:, :, 3] = np.where(keep, arr[:, :, 3], 0)
    fl = Image.fromarray(arr, "RGBA")
fa = np.array(fl)[:, :, 3] > 10
ys, xs = np.where(fa)
pad = 4
fl = fl.crop((max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad),
              int(xs.max()) + pad + 1, int(ys.max()) + pad + 1))

gap = 23  # 5px crop margin below letter feet + 23 = 28px visual gap, as v1
W = top.size[0]
H = pad_top + top.size[1] + gap + fl.size[1] + 14
canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
canvas.alpha_composite(top, (0, pad_top))
canvas.alpha_composite(fl, ((W - fl.size[0]) // 2, pad_top + top.size[1] + gap))
out = ROOT / "public/images/hero-green.png"
canvas.save(out)
print(f"saved {out} size={canvas.size} aspect={canvas.size[0]/canvas.size[1]:.3f} flourish={fl.size}")
