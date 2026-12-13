# Transparent bottle images for the home page showcase. Run from repo root.
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import json
IDS = [p['id'] + s for p in json.load(open('backend/data/products.json', encoding='utf-8')) for s in ('', '-30ml')]

def cutout(pid):
    im = Image.open(f'frontend/public/img/{pid}.webp').convert('RGB')
    w, h = im.size
    r, g, b = im.split()
    ink = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda v: 255 if v < 236 else 0)
    ink = ink.filter(ImageFilter.MedianFilter(5))
    px = ink.load()
    spans = {}
    for y in range(h):
        xs = [x for x in range(w) if px[x, y]]
        if len(xs) > 8:
            spans[y] = (xs[0], xs[-1])
    # the bottle stops where the floor shadow suddenly spreads wider than the body
    mid = spans[int(h * .68)]
    body = mid[1] - mid[0]
    bottom = max(spans)
    for y in range(int(h * .72), max(spans) + 1):
        if y not in spans or spans[y][1] - spans[y][0] > body * 1.04:
            bottom = y
            break
    mask = Image.new('L', (w, h), 0)
    d = ImageDraw.Draw(mask)
    for y, (a, z) in spans.items():
        if y < bottom:
            d.line([(a, y), (z, y)], fill=255)
    mask = mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = im.convert('RGBA')
    out.putalpha(mask)
    out = out.crop(mask.getbbox())
    out.thumbnail((440, 900), Image.LANCZOS)
    out.save(f'frontend/public/img/{pid}-cut.webp', 'WEBP', quality=88)
    return out

outs = [cutout(i) for i in IDS]
sheet = Image.new('RGB', (len(outs) * 300, 700), (70, 130, 120))
for i, o in enumerate(outs):
    sheet.paste(o, (i * 300 + (300 - o.width) // 2, 680 - o.height), o)
import sys
sheet.save(sys.argv[1])
