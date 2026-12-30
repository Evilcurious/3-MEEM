"""Hero artwork per the supplied photo design: dark-green serif 3MEEM with
the gold bottle above and the gold flourish+drop below — no MISHKAT band.

v2 fixes:
- The 3MEEM letters actually end at lockup y289 (the "3" lower curl lowest),
  but v1 cropped the top band at y272, slicing the bottom off the "3".
  Crop now ends at y294 (MISHKAT starts at y300).
- The little bottle outline above the letters wore the old cap; it now wears
  the same clean gold spray pump as the story bottle (pump-cutout.png,
  scripts/make-pump-cutout.py), seated on the bottle's neck ring.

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

# Erase the old cap (lockup x344-428, y14-58; neck ring from y60 stays).
arr = np.array(top)
arr[8:60, 332:429, 3] = 0
top = Image.fromarray(arr, "RGBA")

# Gold spray pump on the neck ring: cap was 84px wide centred at lockup
# x386; pump bottom sits at lockup y60 (top of the neck ring).
pump = Image.open(ROOT / "public/images/pump-cutout.png").convert("RGBA")
pw = 84
ph = round(pump.size[1] * pw / pump.size[0])
pump = pump.resize((pw, ph), Image.LANCZOS)
pump_cx = 386 - 6          # in top-crop coords
pump_bottom = 60           # in top-crop coords
pad_top = 54               # headroom so the pump top (>=0) fits the canvas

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

gap = 24
W = top.size[0]
H = pad_top + top.size[1] + gap + fl.size[1] + 14
canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
canvas.alpha_composite(top, (0, pad_top))
canvas.alpha_composite(pump, (pump_cx - pw // 2, pad_top + pump_bottom - ph))
canvas.alpha_composite(fl, ((W - fl.size[0]) // 2, pad_top + top.size[1] + gap))
out = ROOT / "public/images/hero-green.png"
canvas.save(out)
print(f"saved {out} size={canvas.size} aspect={canvas.size[0]/canvas.size[1]:.3f} pump={pw}x{ph} flourish={fl.size}")
