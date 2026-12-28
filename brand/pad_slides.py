# Gives the desktop home banners room above and below the bottles. On a wide, short window the
# banner is cut at the top and bottom, which took the caps off. Reads the uncut artwork from
# brand/ai/slides/full/{id}.webp. Run from repo root (after use_slides.py, copy its output there first).
from PIL import Image, ImageDraw, ImageFilter
W, H, PAD = 1920, 800, 64
S = (H - 2 * PAD) / H

def stretch(strip, size, blur):
    return strip.resize(size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(blur))

def ramp(w, h, up):            # mask that fades the filled part into the picture
    m = Image.new('L', (w, h), 255); d = ImageDraw.Draw(m)
    for k in range(28):
        y = h - 1 - k if up else k
        d.line((0, y, w, y), fill=round(255 * k / 28))
    return m

for pid in ('tuscan-leather', 'creed-aventus', 'gucci-flora', 'miss-dior', 'winter-sale', 'christmas-sale'):
    art = Image.open(f'brand/ai/slides/full/{pid}.webp').convert('RGB')
    w, h = round(W * S), H - 2 * PAD
    art = art.resize((w, h), Image.LANCZOS)
    # the sale groups stand on the right, the single bottles on the left
    left = pid.endswith('sale')
    edge = art.crop((0, 0, 6, h) if left else (w - 6, 0, w, h)).resize((1, h), Image.BOX)
    side = stretch(edge, (W - w + 40, h), 3)
    band = Image.new('RGB', (W, h))
    band.paste(art, (W - w if left else 0, 0))
    mask = Image.new('L', side.size, 255); d = ImageDraw.Draw(mask)
    for x in range(40):
        d.line((side.width - 1 - x if left else x, 0, side.width - 1 - x if left else x, h), fill=round(255 * x / 40))
    band.paste(side, (0 if left else w - 40, 0), mask)
    out = Image.new('RGB', (W, H))
    out.paste(band, (0, PAD))
    for up in (True, False):
        strip = band.crop((0, 0, W, 14) if up else (0, h - 14, W, h))
        fill = stretch(strip.transpose(Image.FLIP_TOP_BOTTOM), (W, PAD + 28), 7)
        out.paste(fill, (0, 0 if up else H - PAD - 28), ramp(W, PAD + 28, up))
    out.save(f'frontend/public/img/slides/{pid}.webp', 'WEBP', quality=88)
    print(pid)
