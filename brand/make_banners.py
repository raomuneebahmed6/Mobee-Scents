# Sets Mobee bottle cutouts on the generated backgrounds. Run from repo root.
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
# background: [(centre x, base y, height) per podium spot] in the 1536x1024 source
ONE = {'dark': (1064, 765), 'blush': (1056, 745), 'amber': (1055, 735), 'blue': (1100, 690)}
def pair(k, h=420):
    x, y = ONE[k]; return [(x - 130, y - 8, int(h * .86)), (x + 95, y + 6, h)]
def trio(k, h=410):
    x, y = ONE[k]; return [(x - 215, y - 10, int(h * .82)), (x + 215, y - 10, int(h * .82)), (x, y + 10, h)]
STONE = [(700, 662, 330), (1240, 548, 330), (1100, 758, 390)]
BANNERS = {
 'home':   ('dark',  trio('dark'),  ['creed-aventus', 'janan-gold', 'tuscan-leather']),
 'shop':   ('stone', STONE,         ['miss-dior', 'creed-aventus', 'janan-gold']),
 'men':    ('dark',  pair('dark'),  ['creed-aventus', 'dior-sauvage']),
 'women':  ('blush', trio('blush'), ['gucci-flora', 'jadore', 'miss-dior']),
 'summer': ('blue',  pair('blue'),  ['janan-sports', 'dior-sauvage']),
 'winter': ('amber', pair('amber'), ['oud-ispahan', 'tuscan-leather']),
 'office': ('stone', STONE,         ['office-for-men', 'silk-musk', 'dunhill-desire']),
 'strong': ('amber', trio('amber'), ['one-million', 'afnan-9pm', 'black-oud']),
 'unisex': ('blue',  trio('blue'),  ['santal-33', 'reef-33', 'white-oud']),
 'value':  ('blush', pair('blush'), ['gucci-rush', 'miss-dior']),
 'testers':('stone', [(700, 662, 250), (1240, 548, 250), (1100, 758, 290)], ['arabian-tonka', 'pacific-chill', 'ombre-leather']),
 'blog':   ('amber', pair('amber'), ['red-tobacco', 'romantic-coffee']),
}
for name, (bg, spots, ids) in BANNERS.items():
    if name in ('men', 'women'): continue   # made by make_scenes.py
    base = Image.open(f'brand/ai/mobee-bg-{bg}.jpg').convert('RGBA').resize((1536, 1024))
    for (x, y, h), pid in zip(spots, ids):
        b = Image.open(f'frontend/public/img/{pid}-cut.webp').convert('RGBA')
        b = b.crop(b.getbbox()); b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS)
        rgb, a = b.convert('RGB'), b.getchannel('A')
        tone = {'dark': .9, 'amber': .9, 'blue': .92}.get(bg, 1)
        b = ImageEnhance.Brightness(rgb).enhance(tone).convert('RGBA'); b.putalpha(a)
        sh = Image.new('L', base.size, 0)
        ImageDraw.Draw(sh).ellipse((x - b.width * .62, y - 14, x + b.width * .62, y + 18), fill=170)
        base.paste((10, 8, 8, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
        base.alpha_composite(b, (round(x - b.width / 2), y - h))
    out = base.convert('RGB').crop((0, 170, 1536, 870))
    out.save(f'frontend/public/img/banners/{name}.webp', 'WEBP', quality=82)
    out.crop((560, 0, 1536, 700)).save(f'frontend/public/img/banners/{name}-m.webp', 'WEBP', quality=80)
import sys, glob
if len(sys.argv) > 1:
    s = Image.new('RGB', (1536, 6 * 350), 'white')
    for i, n in enumerate(BANNERS): s.paste(Image.open(f'frontend/public/img/banners/{n}.webp').resize((768, 350)), ((i % 2) * 768, (i // 2) * 350))
    s.save(sys.argv[1], quality=88)

# 4:5 scenes behind the product-page sprayer, podium centred near the bottom
for fam, bg in {'Fresh': 'blue', 'Woody': 'amber', 'Oriental': 'dark', 'Musk': 'blush'}.items():
    x, y = ONE[bg]
    base = Image.open(f'brand/ai/mobee-bg-{bg}.jpg').convert('RGB').resize((1536, 1024))
    bottom = max(y + 96, 800)
    base.crop((x - 320, bottom - 800, x + 320, bottom)).resize((800, 1000), Image.LANCZOS).save(f'frontend/public/img/banners/stage-{fam.lower()}.webp', 'WEBP', quality=80)
