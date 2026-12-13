# Card pictures (bottle on a scene in its own colour) and the For him / For her rock banners.
# Run from repo root, after make_banners.py. Writes img/card/{id}.webp and img/banners/{men,women}{,-m}.webp
import json, os, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps
def bg(name): return Image.open(f'brand/ai/{name}.jpg').convert('RGB')
def hue(im, deg):
    h, s, v = im.convert('HSV').split()
    return Image.merge('HSV', (h.point(lambda x: (x + round(deg * 256 / 360)) % 256), s, v)).convert('RGB')
def bottle(pid, height, angle=0):
    b = Image.open(f'frontend/public/img/{pid}-cut.webp').convert('RGBA'); b = b.crop(b.getbbox())
    b = b.resize((round(b.width * height / b.height), height), Image.LANCZOS)
    return b.rotate(angle, Image.BICUBIC, expand=True) if angle else b
def shadow(base, x, y, w, strength, blur):
    m = Image.new('L', base.size, 0)
    ImageDraw.Draw(m).ellipse((x - w, y - w * .13, x + w, y + w * .16), fill=strength)
    base.paste((8, 5, 6, 255), (0, 0), m.filter(ImageFilter.GaussianBlur(blur)))
def place(base, pid, x, y, h, angle=0, lift=0):
    b = bottle(pid, h, angle); b = b.crop(b.getbbox()); w = b.width
    shadow(base, x, y, w * (.62 if not lift else .5), 185 if not lift else 130, 9 if not lift else 22)
    base.alpha_composite(b, (round(x - w / 2), round(y - b.height - lift)))
    return w

# name: (file, centre x, y the bottle stands on, crop height)
SCENE = {
    'creed': ('reserve-creed-aventus', 500, 1045, 1125), 'dior': ('reserve-dior-sauvage', 515, 990, 1125),
    'tuscan': ('reserve-tuscan-leather', 508, 975, 1125), 'oud': ('reserve-oud-ispahan', 508, 1005, 1125),
    'tonka': ('reserve-arabian-tonka', 508, 1030, 1125), 'gucci': ('reserve-gucci-flora', 500, 955, 1125),
    'sea': ('mobee-bg-blue', 1100, 695, 800), 'blush': ('mobee-bg-blush', 1056, 745, 800),
    'stone': ('mobee-bg-stone', 1100, 758, 800), 'dark': ('mobee-bg-dark', 1064, 765, 800), 'amber': ('mobee-bg-amber', 1055, 735, 800),
}
# perfume: (scene, mirrored, hue shift in degrees)
CARD = {
    'janan-sports': ('dior', 0, 0), 'creed-aventus': ('creed', 0, 0), 'janan-gold': ('amber', 0, 8), 'dior-sauvage': ('sea', 0, -8),
    'office-for-men': ('sea', 1, -14), 'tuscan-leather': ('tuscan', 0, 0), 'silk-musk': ('blush', 0, 0), 'one-million': ('creed', 1, 6),
    'afnan-9pm': ('tonka', 1, 0), 'dunhill-desire': ('oud', 1, 0), 'oud-ispahan': ('oud', 0, 0), 'reef-33': ('amber', 1, 4),
    'arabian-tonka': ('tonka', 0, 0), 'santal-33': ('stone', 1, 0), 'black-oud': ('dark', 0, 0), 'white-oud': ('stone', 0, 4),
    'pacific-chill': ('dior', 1, -62), 'david-beckham': ('dior', 0, -140), 'black-ice': ('sea', 0, 0), 'cartier-pasha': ('dior', 1, -80),
    'ombre-leather': ('tuscan', 1, -4), 'thomas-kosmala-4': ('tuscan', 0, 8), 'acqua-profondo': ('dior', 1, 0), 'romantic-coffee': ('tonka', 0, -6),
    'red-tobacco': ('oud', 0, 6), 'gucci-rush': ('gucci', 1, 32), 'gucci-flora': ('gucci', 0, 0), 'jadore': ('stone', 0, 2), 'miss-dior': ('blush', 1, 0),
}
TILT = [0, -9, 0, 10, 0, -7, 8]
os.makedirs('frontend/public/img/card', exist_ok=True)
products = json.load(open('backend/data/products.json', encoding='utf-8'))
for i, p in enumerate(products):
    key, mirror, shift = CARD.get(p['id'], ('dark', 0, 0))
    name, cx, y, ch = SCENE[key]; base = bg(name); W = base.width
    if mirror: base = ImageOps.mirror(base); cx = W - cx
    if shift: base = hue(base, shift)
    cw = round(ch * .8); left = max(0, min(W - cw, cx - cw // 2)); top = max(0, min(base.height - ch, round(y - ch * .84)))
    out = base.crop((left, top, left + cw, top + ch)).resize((800, 1000), Image.LANCZOS).convert('RGBA')
    x = round((cx - left) * 800 / cw); foot = round((y - top) * 1000 / ch)
    angle = TILT[i % len(TILT)]
    place(out, p['id'], x, foot, 640, angle, 34 if angle else 0)
    out.convert('RGB').save(f"frontend/public/img/card/{p['id']}.webp", 'WEBP', quality=82)

# banners: bottles wedged into a wet rock at different angles
def nestle(out, clean, x, y, w):
    random.seed(x)
    pts = [(x - w * .75 + i * w * 1.5 / 10, y - random.randint(10, 24)) for i in range(11)]
    m = Image.new('L', out.size, 0)
    ImageDraw.Draw(m).polygon(pts + [(x + w * .75, y + 30), (x - w * .75, y + 30)], fill=255)
    out.paste(clean, (0, 0), m.filter(ImageFilter.GaussianBlur(2.5)))
sea = bg('mobee-bg-blue').resize((1536, 1024))
rose = ImageEnhance.Color(ImageEnhance.Brightness(hue(sea, 128)).enhance(1.42)).enhance(.8)
rose = Image.blend(rose, Image.new('RGB', rose.size, (255, 214, 220)), .26)
BAN = {'men': (sea, [('creed-aventus', 930, 735, 350, 15), ('dior-sauvage', 1240, 720, 440, -11)]),
       'women': (rose, [('gucci-flora', 840, 745, 320, 16), ('miss-dior', 1100, 725, 420, -4), ('jadore', 1360, 740, 330, -18)])}
for name, (scene, items) in ({} if os.path.exists('frontend/public/img/blog') else BAN).items():   # the two banners are now ChatGPT photographs
    clean = scene.convert('RGBA'); out = clean.copy()
    for pid, x, y, h, angle in items:
        w = place(out, pid, x, y, h, angle); nestle(out, clean, x, y, w)
    full = out.convert('RGB').crop((0, 170, 1536, 870))
    full.save(f'frontend/public/img/banners/{name}.webp', 'WEBP', quality=84)
    full.crop((560, 0, 1536, 700)).save(f'frontend/public/img/banners/{name}-m.webp', 'WEBP', quality=82)
# home "About" picture
ab = bg('mobee-bg-dark').resize((1536, 1024)).convert('RGBA')
place(ab, 'janan-sports', 915, 770, 430, 8); place(ab, 'janan-gold', 1215, 785, 500, -7)
if not os.path.exists('frontend/public/img/blog'): ab.convert('RGB').crop((436, 24, 1536, 1024)).save('frontend/public/img/banners/about.webp', 'WEBP', quality=84)
if len(sys.argv) > 1:
    s = Image.new('RGB', (1600, 1900), 'white')
    for i, p in enumerate(products[:29]): s.paste(Image.open(f"frontend/public/img/card/{p['id']}.webp").resize((200, 250)), ((i % 8) * 200, (i // 8) * 250))
    for i, n in enumerate(BAN): s.paste(Image.open(f'frontend/public/img/banners/{n}.webp').resize((800, 365)), (i * 800, 1100))
    s.save(sys.argv[1], quality=88)
