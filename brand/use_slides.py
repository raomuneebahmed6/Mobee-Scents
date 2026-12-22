# Home slider: the two sale banners, from brand/ai/slides/{id}.png (ChatGPT, 1536x1024, bottles on the right).
# Run from repo root. Optional argument: another output folder, for a preview.
import sys
from PIL import Image, ImageDraw, ImageFilter
out = sys.argv[1] if len(sys.argv) > 1 else 'frontend/public/img/slides'
for pid in ('winter-sale', 'christmas-sale'):
    src = Image.open(f'brand/ai/slides/{pid}.png').convert('RGB')
    # desktop 12:5 - keep the full height of the group, widen the plain left side
    band = src.crop((0, 76, 1536, 956)); extra = 2112 - 1536
    wide = Image.new('RGB', (2112, 880)); wide.paste(band, (extra, 0))
    edge = band.crop((0, 0, 48, 880)).resize((1, 880), Image.BOX).filter(ImageFilter.GaussianBlur(6))   # the plain wall, one column
    soft = edge.resize((extra + 420, 880))
    mask = Image.new('L', soft.size, 255); d = ImageDraw.Draw(mask)
    for x in range(420): d.line((extra + x, 0, extra + x, 880), fill=round(255 * (1 - x / 419)))
    wide.paste(soft, (0, 0), mask)
    wide.resize((1920, 800), Image.LANCZOS).save(f'{out}/{pid}.webp', 'WEBP', quality=86)
    # phone 4:5 - the group in the top 60%, the foot left dark for the headline and button
    top = src.crop((448, 90, 1536, 1024)); foot = top.getpixel((10, top.height - 4)); foot = tuple(v // 2 for v in foot)
    tall = Image.new('RGB', (1088, 1360), foot); tall.paste(top, (0, 0))
    fade = Image.new('L', (1088, 220), 0); d = ImageDraw.Draw(fade)
    for y in range(220): d.line((0, y, 1088, y), fill=round(255 * y / 219))
    tall.paste(Image.new('RGB', (1088, 220), foot), (0, top.height - 220), fade)
    tall.resize((900, 1125), Image.LANCZOS).save(f'{out}/{pid}-m.webp', 'WEBP', quality=84)
