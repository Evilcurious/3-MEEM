"""Clean gold spray-pump cutout from the supplied pump photo (v3, geometric).

v1 keyed on luminance -> kept the grey spray mist as a dark wedge.
v2 keyed on warm-gold -> kept the warm-tinted dark background as a halo.
v3: the pump is two stacked cylinders, so the silhouette is geometric
(rounded rectangles + elliptical top rim fitted to the measured metal
edges: upper x457-552 y364-462, lower x429-581 y445-554 in photo coords) and all RGB
detail (dark bronze reflections, white nozzle disc) comes from the photo
inside that shape. Feathered 1px at photo scale.

Outputs:
- public/images/pump-cutout.png  tight transparent pump (photo scale)
- public/images/mishkat-pump.png same pump on a 993x236 canvas (story bottle
  cap footprint, so the existing cap track covers it at the final state)
- public/images/showcase-pump.jpg full photo (product gallery)
Source: WhatsApp Image 2026-12-30 at 4.19.06 PM.jpeg (1086x1448)."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = Path("/tmp/arena-coding-uploads/WhatsApp Image 2026-12-30 at 4.19.06 PM.jpeg")

im = Image.open(SRC).convert("RGB")
im.save(ROOT / "public/images/showcase-pump.jpg", quality=90)
a = np.array(im).astype(int)

def rounded_rect(shape, x0, x1, y0, y1, radii):
    """radii = (tl, tr, br, bl) corner radii."""
    h, w = shape
    yy, xx = np.mgrid[0:h, 0:w]
    m = (xx >= x0) & (xx <= x1) & (yy >= y0) & (yy <= y1)
    corners = [(x0, y0, radii[0], -1, -1), (x1, y0, radii[1], 1, -1),
               (x1, y1, radii[2], 1, 1), (x0, y1, radii[3], -1, 1)]
    for cx, cy, r, sx, sy in corners:
        if r <= 0:
            continue
        in_sq = (xx >= min(cx, cx + sx * r)) & (xx <= max(cx, cx + sx * r)) & \
                (yy >= min(cy, cy + sy * r)) & (yy <= max(cy, cy + sy * r))
        far = (xx - cx - sx * r) ** 2 + (yy - cy - sy * r) ** 2 > r * r
        m &= ~(in_sq & far)
    return m

# Upper cylinder: straight sides x457-552 from y372, elliptical top rim
# (y364 at centre rising to y372 at the sides, measured per-column).
mask = rounded_rect(a.shape[:2], 457, 552, 372, 462, (0, 0, 3, 3))
_h, _w = a.shape[:2]
_yy, _xx = np.mgrid[0:_h, 0:_w]
_cx, _hw = 504.5, 47.5
_ytop = 372 - 8 * np.sqrt(np.clip(1 - ((_xx - _cx) / _hw) ** 2, 0, 1))
mask |= (_xx >= 457) & (_xx <= 552) & (_yy >= 364) & (_yy < 372) & (_yy >= _ytop)
# Lower cylinder: x429-581, top rim y445 (measured outside the upper cylinder).
mask |= rounded_rect(a.shape[:2], 429, 581, 445, 554, (12, 12, 5, 5))

alpha = ndimage.gaussian_filter(mask.astype(float), 0.8)
alpha = np.clip(alpha * 1.18 - 0.09, 0, 1)

bg = np.array([18, 16, 13], float)
rgb = np.clip((a - (1 - alpha[:, :, None]) * bg) / np.maximum(alpha[:, :, None], 0.001), 0, 255)
out = np.dstack([rgb, alpha * 255]).astype(np.uint8)
pump_full = Image.fromarray(out, "RGBA")

ys, xs = np.where(alpha > 0.08)
pad = 3
tight = pump_full.crop((max(0, int(xs.min()) - pad), max(0, int(ys.min()) - pad),
                        int(xs.max()) + pad + 1, int(ys.max()) + pad + 1))
print("tight pump", tight.size, "bbox x", int(xs.min()), int(xs.max()), "y", int(ys.min()), int(ys.max()))
tight.save(ROOT / "public/images/pump-cutout.png")

tw = 178
th = round(tight.size[1] * tw / tight.size[0])
resized = tight.resize((tw, th), Image.LANCZOS)
canvas = Image.new("RGBA", (993, 236), (0, 0, 0, 0))
canvas.alpha_composite(resized, (496 - tw // 2, 232 - th))
canvas.save(ROOT / "public/images/mishkat-pump.png")
print(f"story pump {tw}x{th} at x={496-tw//2} y={232-th}")

cream = Image.new("RGBA", tight.size, (255, 250, 240, 255))
cream.alpha_composite(tight)
cream.resize((tight.size[0] * 3, tight.size[1] * 3), Image.LANCZOS).convert("RGB").save("/tmp/pump-v3-cream.jpg", quality=92)
body = Image.open(ROOT / "public/images/mishkat-body.png").convert("RGBA")
comp = Image.new("RGBA", (993, 500), (255, 250, 240, 255))
comp.alpha_composite(body, (0, 232 - 4))
comp.alpha_composite(canvas, (0, 0))
comp.crop((220, 0, 780, 430)).convert("RGB").save("/tmp/pump-v3-body.jpg", quality=92)
# outline-fit check on the source photo
ov = np.array(im).astype(int)
edge = mask & ~ndimage.binary_erosion(mask)
ov[edge] = [255, 0, 0]
Image.fromarray(ov.astype(np.uint8)).crop((380, 320, 640, 590)).resize((780, 810), Image.NEAREST).save("/tmp/pump-v3-outline.jpg", quality=92)
print("previews saved")
