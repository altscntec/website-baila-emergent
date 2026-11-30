#!/usr/bin/env python3
"""Square, 4:3 and 16:9 versions of every event poster for the Event structured data.

Google's event rich results want the image in several aspect ratios (1x1, 4x3, 16x9), each at least
720px wide, and only accept absolute URLs. The poster is placed whole on a blurred, darkened copy of
itself so the title text stays readable at every ratio.

    python3 scripts/make-schema-images.py          # builds public/images/events/schema/<id>-{1x1,4x3,16x9}.jpg
"""
import re
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/images/events/schema"
RATIOS = {"1x1": (1200, 1200), "4x3": (1200, 900), "16x9": (1280, 720)}

def posters():
    src = (ROOT / "src/utils/constants.js").read_text()
    block = src[src.index("export const ALL_EVENTS"):src.index("export const EVENTS")]
    for m in re.finditer(r'id:\s*"([^"]+)"[\s\S]*?image_url:\s*"([^"]+)"', block):
        yield m.group(1), ROOT / "public" / m.group(2).lstrip("/")

def variant(poster, size):
    W, H = size
    bg = poster.convert("RGB").resize((W, H))
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(40))).enhance(0.45)
    k = min(W / poster.width, H / poster.height)
    fg = poster.convert("RGB").resize((round(poster.width * k), round(poster.height * k)), Image.LANCZOS)
    bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2))
    return bg

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for eid, path in posters():
        if not path.exists():
            print("missing poster", path); continue
        poster = Image.open(path)
        for name, size in RATIOS.items():
            out = OUT / f"{eid}-{name}.jpg"
            variant(poster, size).save(out, "JPEG", quality=86, optimize=True, progressive=True)
            print(out.relative_to(ROOT / "public"), out.stat().st_size // 1024, "KB")
