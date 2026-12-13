# Testers photographed on the same scenes as the product stage. Run from repo root.
import json
from PIL import Image, ImageDraw, ImageFilter
P = json.load(open('backend/data/products.json', encoding='utf-8'))
def cutout(path):
    im = Image.open(path).convert('RGB'); w, h = im.size
    r, g, b = im.split()
    from PIL import ImageChops
    ink = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda v: 255 if v < 240 else 0).filter(ImageFilter.MedianFilter(5))
    px = ink.load(); spans = {}
    for y in range(h):
        xs = [x for x in range(w) if px[x, y]]
        if len(xs) > 8: spans[y] = (xs[0], xs[-1])
    mid = spans[int(h * .72)]; body = mid[1] - mid[0]; bottom = max(spans)
    for y in range(int(h * .75), max(spans) + 1):
        if y not in spans or spans[y][1] - spans[y][0] > body * 1.05: bottom = y; break
    mask = Image.new('L', (w, h), 0); d = ImageDraw.Draw(mask)
    for y, (a, z) in spans.items():
        if y < bottom: d.line([(a, y), (z, y)], fill=255)
    out = im.convert('RGBA'); out.putalpha(mask.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)))
    return out.crop(mask.getbbox())
for p in P:
    for size, tall in ((10, 640), (5, 500)):
        t = cutout(f"brand/testers/{p['id']}-{size}ml.png")
        t = t.resize((round(t.width * tall / t.height), tall), Image.LANCZOS)
        im = Image.open(f"frontend/public/img/banners/stage-{p['family'].lower()}.webp").convert('RGBA')
        x, base = 400, 878
        sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).ellipse((x - t.width * .9, base - 14, x + t.width * .9, base + 18), fill=185)
        im.paste((8, 6, 5, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
        im.alpha_composite(t, (x - t.width // 2, base - tall))
        im.convert('RGB').save(f"frontend/public/img/scene/{p['id']}-{size}ml.webp", 'WEBP', quality=82)
