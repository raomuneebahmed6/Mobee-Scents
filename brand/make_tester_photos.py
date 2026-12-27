# 5 ml and 10 ml tester pictures for every perfume, from one real-looking photo of each size: the wall and liquid
# take the perfume's colour and the Mobee label is printed on the blank paper. Run from repo root.
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
P = json.load(open('backend/data/products.json', encoding='utf-8'))
logo = Image.open('frontend/public/img/logo-black.png').convert('RGBA'); logo = logo.crop(logo.getchannel('A').getbbox())
FONT = 'C:/Windows/Fonts/GARA.TTF'
# size: (label box, liquid box) in the source photo's pixels
AT = json.load(open('brand/ai/tester/boxes.json'))
def mix(c, k): return tuple(round(255 + (v - 255) * k) for v in c)
def label(w, h, name, size):
    """text runs up the vial, so it is drawn lying down and then turned"""
    L = Image.new('L', (h, w), 255); d = ImageDraw.Draw(L)
    lw = round(h * .4); lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    L.paste(12, ((h - lw) // 2, round(w * .05)), lg.getchannel('A'))
    px = round(w * .25)
    while d.textlength(name.upper(), font=ImageFont.truetype(FONT, px)) > h * .9: px -= 1
    d.text((h / 2, w * .62), name.upper(), font=ImageFont.truetype(FONT, px), fill=12, anchor='mm')
    d.text((h / 2, w * .84), f'T E S T E R   |   {size} M L', font=ImageFont.truetype(FONT, round(w * .11)), fill=40, anchor='mm')
    return L.rotate(90, expand=True)
def soft(size, box, blur):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).rounded_rectangle(box, 14, fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur))
for size in (10, 5):
    src = Image.open(f'brand/ai/tester/t{size}.png').convert('RGB'); W, H = src.size
    lb, lq = AT[str(size)]['label'], AT[str(size)]['liquid']
    # the same photo with the cap off: only the top of the vial is taken from it, so everything else stays put
    bare = src.copy()
    zone = {10: (455, 150, 665, 500), 5: (455, 420, 665, 700)}[size]
    bare.paste(Image.open(f'brand/ai/tester/t{size}-open.png').convert('RGB'), (0, 0), soft(src.size, zone, 10))
    for p, (src, tail) in [(p, v) for p in P for v in ((Image.open(f'brand/ai/tester/t{size}.png').convert('RGB'), ''), (bare, '-open'))]:
        c = tuple(int(p['color'][i:i + 2], 16) for i in (1, 3, 5))
        # wall (and, a little, the stone) in a soft shade of the perfume; liquid in its full colour
        out = ImageChops.multiply(src, Image.new('RGB', src.size, mix(c, .55)))
        liquid = ImageChops.multiply(src, Image.new('RGB', src.size, mix(c, .92)))
        out.paste(liquid, (0, 0), soft(src.size, lq, 2.5))
        # label and cap stay as photographed
        paper = src.crop(lb)
        out.paste(ImageChops.multiply(paper, label(lb[2] - lb[0], lb[3] - lb[1], p['name'], size).convert('RGB')), lb[:2])
        cw = round(W); ch = round(cw * 1.25)
        out = out.crop((0, max(0, (H - ch) // 2), cw, max(0, (H - ch) // 2) + ch)).resize((800, 1000), Image.LANCZOS)
        out.save(f"frontend/public/img/scene/{p['id']}-{size}ml{tail}.webp", 'WEBP', quality=84)
# the wall behind the pump's button, shown while the button is pressed down (filled row by row from both sides)
import numpy as np
for size, (x0, y0, x1, y1) in {10: (516, 340, 608, 424), 5: (521, 541, 603, 616)}.items():
    k = 800 / 1122
    a, b, c, d = int(x0 * k) - 2, int(y0 * k) - 3, int(x1 * k + .999) + 2, int(y1 * k)
    for p in P:
        im = np.array(Image.open(f"frontend/public/img/scene/{p['id']}-{size}ml-open.webp").convert('RGB'), float)
        t = np.linspace(0, 1, c - a)[None, :, None]
        fill = im[b:d, a - 3:a].mean(1)[:, None] * (1 - t) + im[b:d, c:c + 3].mean(1)[:, None] * t
        Image.fromarray(fill.round().astype('uint8')).save(f"frontend/public/img/scene/{p['id']}-{size}ml-nohead.webp", 'WEBP', quality=90)
    print(size, 'patch', [a, b, c - a, d - b])
print('done', len(P))
