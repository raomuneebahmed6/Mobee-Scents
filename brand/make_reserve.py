# Mobee Reserve scenes (800x1200): our bottle cutout on its mood backdrop. Run from repo root.
# Put a backdrop at brand/ai/reserve-{id}.jpg|png (empty plinth, lower third); until then a mood background is cropped.
import glob, os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
FALLBACK = {'creed-aventus': ('dark', 1064, 765), 'dior-sauvage': ('blue', 1100, 690), 'tuscan-leather': ('amber', 1055, 735),
            'oud-ispahan': ('dark', 1064, 765), 'arabian-tonka': ('amber', 1055, 735), 'gucci-flora': ('blush', 1056, 745)}
# where the bottle stands on a generated 800x1200 backdrop: (centre x, base y, height); tune per image
SPOT = {'creed-aventus': (390, 822, 500), 'dior-sauvage': (400, 790, 500), 'tuscan-leather': (394, 790, 500),
        'oud-ispahan': (396, 794, 500), 'arabian-tonka': (394, 824, 500), 'gucci-flora': (390, 788, 500)}
os.makedirs('frontend/public/img/reserve', exist_ok=True)
for pid, (bg, px, py) in FALLBACK.items():
    src = glob.glob(f'brand/ai/reserve-{pid}.*')
    if src:
        im = Image.open(src[0]).convert('RGB'); k = max(800 / im.width, 1200 / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        l, t = (im.width - 800) // 2, (im.height - 1200) // 2
        base = im.crop((l, t, l + 800, t + 1200)).convert('RGBA'); x, y, h = SPOT[pid]
    else:
        im = Image.open(f'brand/ai/mobee-bg-{bg}.jpg').convert('RGB').resize((1536, 1024))
        bottom = min(1024, py + 180); top = max(0, bottom - 840); w = 560
        base = im.crop((px - w // 2, top, px + w // 2, top + 840)).resize((800, 1200), Image.LANCZOS).convert('RGBA')
        x, y, h = 400, round((py - top) * 1200 / 840), 520
    b = Image.open(f'frontend/public/img/{pid}-cut.webp').convert('RGBA')
    b = b.crop(b.getbbox()); b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS)
    a = b.getchannel('A'); b = ImageEnhance.Brightness(b.convert('RGB')).enhance(.93).convert('RGBA'); b.putalpha(a)
    sh = Image.new('L', base.size, 0)
    ImageDraw.Draw(sh).ellipse((x - b.width * .65, y - 18, x + b.width * .65, y + 22), fill=190)
    base.paste((8, 6, 6, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(12)))
    base.alpha_composite(b, (round(x - b.width / 2), y - h))
    base.convert('RGB').save(f'frontend/public/img/reserve/{pid}.webp', 'WEBP', quality=84)
