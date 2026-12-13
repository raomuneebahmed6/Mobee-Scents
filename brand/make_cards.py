# One notes card per perfume (our own layout). Run from repo root; rerun after names or notes change.
import json, re
from PIL import Image, ImageDraw, ImageFont, ImageFilter
P = json.load(open('backend/data/products.json', encoding='utf-8'))
PHOTOS = json.load(open('frontend/src/notePhotos.json'))
W, H = 1000, 1250
F = lambda f, s: ImageFont.truetype('C:/Windows/Fonts/' + f, s)
SERIF, BOLD, REG = 'GARABD.TTF', 'segoeuib.ttf', 'segoeui.ttf'
photo = lambda n: next((v for k, v in PHOTOS if re.search(k, n, re.I)), 'musk')
def mix(a, b, t): return tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))
def circle(name, d):
    im = Image.open(f'frontend/public/img/notes/{name}.webp').convert('RGB')
    base = Image.new('RGB', (d * 3, d * 3), 'white')
    base.paste(im.resize((int(d * 2.6),) * 2, Image.LANCZOS), (int(d * .2),) * 2)
    m = Image.new('L', base.size, 0); ImageDraw.Draw(m).ellipse((0, 0, d * 3 - 1, d * 3 - 1), fill=255)
    base.putalpha(m); return base.resize((d, d), Image.LANCZOS)
for p in P:
    c = tuple(int(p['color'].lstrip('#')[i:i+2], 16) for i in (0, 2, 4))
    im = Image.new('RGB', (W, H), mix(c, (255, 255, 255), .84)).convert('RGBA'); d = ImageDraw.Draw(im)
    # arch behind the bottle
    arch = mix(c, (255, 255, 255), .55)
    d.rounded_rectangle((300, 215, 700, 720), radius=200, fill=arch); d.rectangle((300, 460, 700, 720), fill=arch)
    size = 92
    while d.textlength(p['name'], font=F(SERIF, size)) > 900: size -= 4
    d.text((W/2, 86), p['name'], font=F(SERIF, size), fill=(17, 17, 17), anchor='mm')
    who = 'men and women' if p['gender'] == 'Unisex' else p['gender'].lower()
    d.text((W/2, 164), f"{p['family']} Eau de Parfum for {who}", font=F(REG, 34), fill=(60, 60, 60), anchor='mm')
    b = Image.open(f"frontend/public/img/{p['id']}-cut.webp").convert('RGBA'); b = b.crop(b.getbbox())
    b = b.resize((round(b.width * 465 / b.height), 465), Image.LANCZOS)
    sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).ellipse((500 - b.width*.7, 705, 500 + b.width*.7, 740), fill=110)
    im.paste((0, 0, 0, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(10)))
    im.alpha_composite(b, (round(500 - b.width/2), 260))
    d.rounded_rectangle((30, 748, 970, 1222), radius=36, fill=(255, 255, 255))
    y = 764
    for label, key in [('Top', 'top'), ('Heart', 'heart'), ('Base', 'base')]:
        notes = p[key]
        d.text((62, y + 62), label, font=F(SERIF, 44), fill=(17, 17, 17), anchor='lm')
        step = min(160, 760 / max(len(notes), 1)); x0 = 200 + (760 - step * len(notes)) / 2
        for i, n in enumerate(notes):
            cx = x0 + step * (i + .5)
            ic = circle(photo(n), 104); im.alpha_composite(ic, (round(cx - 52), y))
            fs = 25
            while d.textlength(n, font=F(BOLD, fs)) > step - 8 and fs > 17: fs -= 1
            d.text((cx, y + 122), n, font=F(BOLD, fs), fill=(30, 30, 30), anchor='mm')
        if key != 'base': d.line((62, y + 145, 938, y + 145), fill=(232, 232, 232), width=2)
        y += 150
    im.convert('RGB').save(f"frontend/public/img/cards/{p['id']}.webp", 'WEBP', quality=84)
