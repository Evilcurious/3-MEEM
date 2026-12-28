"""Hero artwork: gold bottle above the gold 3MEEM letters (transparent PNG:
public/images/hero-gold.png). The bottle is the gold outline bottle from the
supplied lockup (hero-lockup.png), cropped above the letter tops, dark-green
letter pixels removed, outline thickened 1px so it reads at display size,
and seated so its sides land exactly on the letter tops. No MISHKAT."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
lock = Image.open(ROOT / "public/images/hero-lockup.png").convert("RGBA")
word = Image.open(ROOT / "public/images/wordmark-gold.png").convert("RGBA")

# Bottle zone of the lockup: cap, neck ring and shoulder outline, cut just
# above the letter tops (y~110, before their gold trim) so no letter fragments intrude.
crop = lock.crop((296, 4, 478, 110)).copy()
ca = np.array(crop).astype(int)
green = (ca[:, :, 0] < 95) & (ca[:, :, 1] > ca[:, :, 0] + 5) & (ca[:, :, 1] > 35) & (ca[:, :, 2] < 110)
ca[green, 3] = 0
lab, n = ndimage.label(ca[:, :, 3] > 10)
if n > 1:
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, sz in enumerate(sizes) if sz >= 10])
    ca[:, :, 3] = np.where(keep, ca[:, :, 3], 0)
# Thicken the 1-2px gold outline so it stays visible at hero size.
mask = ca[:, :, 3] > 10
dilated = ndimage.binary_dilation(mask, iterations=1)
fringe = dilated & ~mask
ca[fringe] = [176, 128, 24, 235]
# Trim to content + small pad
ys, xs = np.where(ca[:, :, 3] > 10)
pad = 3
ca = ca[max(0, int(ys.min()) - pad):int(ys.max()) + pad + 1,
        max(0, int(xs.min()) - pad):int(xs.max()) + pad + 1]
bottle = Image.fromarray(ca.astype(np.uint8), "RGBA")
bw = 245  # big hero bottle: 37% of the word width, cap prominent on the letters
bottle = bottle.resize((bw, round(bottle.size[1] * bw / bottle.size[0])), Image.LANCZOS)
print(f"bottle {bottle.size} from crop {ca.shape}")

W = word.size[0] + 32
overlap = 22  # bottle sides land on the letter tops, letters drawn over
H = 14 + bottle.size[1] + word.size[1] - overlap + 14
canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
canvas.alpha_composite(bottle, ((W - bw) // 2, 14))
canvas.alpha_composite(word, (16, 14 + bottle.size[1] - overlap))
out = ROOT / "public/images/hero-gold.png"
canvas.save(out)
print(f"saved {out} size={canvas.size} aspect={canvas.size[0]/canvas.size[1]:.3f}")
