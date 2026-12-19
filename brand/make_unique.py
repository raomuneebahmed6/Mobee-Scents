# Gives each perfume its own backdrop, so no two main photos look alike. Run from repo root.
# Backdrops: brand/ai/sheets/sheet1-4.png, each a 2 x 3 grid of empty studio scenes.
from PIL import Image, ImageDraw, ImageFilter

# perfume: (sheet, cell counted left to right, top to bottom)
PLAN = {
    'rasasi-romance': (1, 1), 'dior-poison': (4, 5), 'good-girl': (2, 1), 'coco-chanel': (2, 0), 'gucci-bloom': (4, 3),
    'ysl-libre': (3, 3), 'black-opium': (4, 2), 'lv-imagination': (3, 5), 'khamrah-qahwa': (1, 3), 'bleu-de-chanel': (3, 2),
    'kouros': (1, 4), 'hawas-ice': (2, 4), 'clive-christian-1872': (4, 0), 'terre-d-hermes': (2, 5), 'ganymede': (3, 4),
    'oud-intense': (1, 0), 'royal-musk': (3, 1), 'ghilaf-e-kaaba': (1, 5), 'royal-oud': (3, 0), 'oud-maracuja': (4, 1),
    'oud-wood': (2, 3), 'reef-33': (4, 4), 'janan-sports': (2, 2),
}

def backdrop(sheet, cell, size=(1000, 1250)):
    im = Image.open(f'brand/ai/sheets/sheet{sheet}.png').convert('RGB')
    w, h = im.width / 2, im.height / 3
    r, c = divmod(cell, 2)
    im = im.crop((round(c * w) + 14, round(r * h) + 14, round((c + 1) * w) - 14, round((r + 1) * h) - 14))
    k = size[0] / size[1]
    cw = min(im.width, round(im.height * k))
    im = im.crop(((im.width - cw) // 2, 0, (im.width + cw) // 2, im.height)).resize(size, Image.LANCZOS)
    return im.filter(ImageFilter.GaussianBlur(0.8))

def place(bg, pid, height, cx, base):
    b = Image.open(f'frontend/public/img/{pid}-cut.webp').convert('RGBA')
    b = b.crop(b.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
    b = b.resize((round(b.width * height / b.height), height), Image.LANCZOS)
    x, y = cx - b.width // 2, base - height
    # soft contact shadow, a tight dark line under the glass, and a faint reflection
    for spread, deep, blur in ((46, 120, 22), (4, 170, 6)):
        m = Image.new('L', bg.size, 0)
        ImageDraw.Draw(m).ellipse((x - spread, base - 14 - spread // 4, x + b.width + spread, base + 12 + spread // 4), fill=deep)
        bg.paste((12, 8, 6), mask=m.filter(ImageFilter.GaussianBlur(blur)))
    ref = b.crop((0, height - height // 4, b.width, height)).transpose(Image.FLIP_TOP_BOTTOM)
    fade = Image.linear_gradient('L').transpose(Image.FLIP_TOP_BOTTOM).resize(ref.size).point(lambda v: v * 60 // 255)
    bg.paste(ref, (x, base - 2), Image.composite(fade, Image.new('L', ref.size, 0), ref.getchannel('A')))
    bg.paste(b, (x, y), b)
    return bg

for pid, (s, c) in PLAN.items():
    im = place(backdrop(s, c), pid, 800, 500, 1085)
    im.save(f'frontend/public/img/photo/{pid}.webp', 'WEBP', quality=86)
    im.resize((800, 1000), Image.LANCZOS).save(f'frontend/public/img/card/{pid}.webp', 'WEBP', quality=86)

# the Oud collection banner gets a scene of its own
for name, size, spots in (('oud', (1536, 700), (('oud-wood', 960, 500), ('royal-oud', 1270, 560))),
                          ('oud-m', (976, 700), (('oud-wood', 330, 500), ('royal-oud', 660, 560)))):
    bg = backdrop(1, 2, size)
    for pid, cx, h in spots: place(bg, pid, h, cx, 640)
    bg.save(f'frontend/public/img/banners/{name}.webp', 'WEBP', quality=86)

W = Image.new('RGB', (300 * 8, 375 * 3), 'white')
for n, pid in enumerate(PLAN): W.paste(Image.open(f'frontend/public/img/photo/{pid}.webp').resize((300, 375)), (300 * (n % 8), 375 * (n // 8)))
import tempfile; W.save(tempfile.gettempdir() + '/uniq.jpg', quality=88)
print(len(PLAN), 'photos')
