"""Extract the gold spray pump from the supplied pump photo and place it on a
993x236 transparent canvas (same footprint as mishkat-cap.png, so the story
cap track geometry covers it). The pump sits on the bottle neck; when the
black cap drops on in the story it covers the pump, like the real bottle.
Also saves the full photo as public/images/showcase-pump.jpg (product gallery).
Source: WhatsApp Image 2026-12-30 at 4.19.06 PM.jpeg (1086x1448)."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = Path("/tmp/arena-coding-uploads/WhatsApp Image 2026-12-30 at 4.19.06 PM.jpeg")
im = Image.open(SRC).convert("RGB")
im.save(ROOT / "public/images/showcase-pump.jpg", quality=90)

crop = im.crop((405, 345, 600, 558))
a = np.array(crop).astype(int)
R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
lum = a.max(axis=2).astype(float)
alpha = np.clip((lum - 28) / 65, 0, 1)
red = (R > 110) & ((R - G) > 55)  # bottle shoulders intruding at crop bottom
alpha[red] = 0
lab, n = ndimage.label(alpha > 0.25)
if n > 1:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = lab == (int(np.argmax(sizes)) + 1)
    alpha = np.where(keep, alpha, 0)
bg = np.array([18, 16, 14], float)
rgb = np.clip((a - (1 - alpha[:, :, None]) * bg) / np.maximum(alpha[:, :, None], 0.001), 0, 255)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
pump = Image.fromarray(out, "RGBA")
ys, xs = np.where(alpha > 0.06)
pad = 3
pump = pump.crop((max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad),
                  int(xs.max()) + pad + 1, int(ys.max()) + pad + 1))
print("pump content", pump.size)
scale = 993 / 1086  # photo width -> story canvas width (same scale as body/cap cutouts)
nw, nh = round(pump.size[0] * scale), round(pump.size[1] * scale)
pump = pump.resize((nw, nh), Image.LANCZOS)
canvas = Image.new("RGBA", (993, 236), (0, 0, 0, 0))
canvas.alpha_composite(pump, (496 - nw // 2, 232 - nh))
dst = ROOT / "public/images/mishkat-pump.png"
canvas.save(dst)
print(f"saved {dst} pump placed {nw}x{nh} at x={496-nw//2} y={232-nh}")

# Preview: pump on the story bottle body (cap canvas bottom overlaps body by 4)
body = Image.open(ROOT / "public/images/mishkat-body.png").convert("RGBA")
comp = Image.new("RGBA", (993, 500), (255, 250, 240, 255))
comp.alpha_composite(body, (0, 232 - 4))
comp.alpha_composite(canvas, (0, 0))
comp.crop((220, 0, 780, 430)).convert("RGB").save("/tmp/pump-on-body.jpg", quality=92)
print("preview saved")
