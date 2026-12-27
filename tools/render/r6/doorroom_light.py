"""PROTOTYPE round 6 · turns doorroom.py's renders into what the page needs (reboot/frames/r6/):
  room-<shot>.webp        the room, its door blank
  room-<shot>-light.webp  the light on that blank door alone, white where the sun is: the page multiplies the chosen
                          door's photograph by it, so the frame's shadow, the shade and the plant's shadow fall on it
and prints the opening's place, to go in src/reboot/r6/Room.tsx.
  python tools/render/r6/doorroom_light.py <render dir>
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "reboot", "frames", "r6")
os.makedirs(out, exist_ok=True)
for shot in ("phone", "desk"):
    im = Image.open(os.path.join(src, f"room-{shot}.webp")).convert("RGB")
    r = json.load(open(os.path.join(src, f"rect-{shot}.json")))
    x0, y0 = r["left"] * im.width, r["top"] * im.height
    box = (round(x0), round(y0), round(x0 + r["width"] * im.width), round(y0 + r["height"] * im.height))
    a = np.asarray(im.crop(box).filter(ImageFilter.GaussianBlur(0.6))).astype(float) / 255
    sun = np.percentile(a.mean(axis=2), 90)             # the blank door in full sun: this becomes white
    light = np.clip(a.mean(axis=2, keepdims=True) / sun, 0, 1) ** 1.35     # a little deeper: a photograph has its own light
    tint = np.clip(a / a.mean(axis=2, keepdims=True), 0.94, 1.06)
    L = np.clip(light * tint, 0, 1)
    Image.fromarray((L * 255 + 0.5).astype("uint8")).save(os.path.join(out, f"room-{shot}-light.webp"), quality=82, method=6)
    im.save(os.path.join(out, f"room-{shot}.webp"), quality=84, method=6)
    sizes = [os.path.getsize(os.path.join(out, f"room-{shot}{s}.webp")) for s in ("", "-light")]
    print(shot, im.size, r, "sun", round(sun, 3), "darkest", round(float(light.min()), 2), sizes)
