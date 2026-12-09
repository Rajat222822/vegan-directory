#!/usr/bin/env python3
"""Downloads the product photos listed in products.json and crops them to 4:5 like the website cards.
    python3 -I prep-images.py products.json out_dir
Images stay outside git (they belong to the brands)."""
import json, os, sys, urllib.request, io
from PIL import Image
spec, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
for p in json.load(open(spec))["products"]:
    dst = os.path.join(out, p["slug"] + ".jpg")
    if os.path.exists(dst): continue
    raw = urllib.request.urlopen(urllib.request.Request(p["url"], headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
    w, h = im.size; tw, th = w, int(w * 5 / 4)
    if th > h: th, tw = h, int(h * 4 / 5)
    l, t = (w - tw) // 2, (h - th) // 2
    im.crop((l, t, l + tw, t + th)).resize((640, 800), Image.LANCZOS).save(dst, quality=90)
    print("image:", p["slug"])
