# Box shots (every perfume, on our plain black/white boxes) and the two model photos. Run from repo root.
import json
from PIL import Image, ImageDraw, ImageFont, ImageFilter
P = json.load(open('backend/data/products.json', encoding='utf-8'))
F = lambda f, s: ImageFont.truetype('C:/Windows/Fonts/' + f, s)
OUT = 'frontend/public/img/gallery/'
# box face in the 1122x1402 scene: x0, y0, x1, y1
FACE = {'black': (79, 307, 527, 1187), 'white': (52, 370, 534, 1187)}
logo = {k: Image.open(f'brand/logo-{v}.png').convert('RGBA') for k, v in {'black': 'white', 'white': 'black'}.items()}
logo = {k: im.crop(im.getbbox()) for k, im in logo.items()}
for p in P:
    box = 'white' if p['gender'] == 'Women' else 'black'
    im = Image.open(f'brand/ai/mobee-box-{box}.jpg').convert('RGBA'); d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = FACE[box]; cx, w = (x0 + x1) // 2, x1 - x0
    ink = (242, 236, 224) if box == 'black' else (20, 20, 20)
    lg = logo[box]; lw = int(w * .56); lg = lg.resize((lw, round(lg.height * lw / lg.width)), Image.LANCZOS)
    ly = y0 + int((y1 - y0) * .34); im.alpha_composite(lg, (cx - lw // 2, ly))
    y = ly + lg.height + 44
    d.line((cx - w * .18, y, cx + w * .18, y), fill=(190, 160, 110), width=3)
    name, size = p['name'].upper(), 40
    while d.textlength(name, font=F('GARA.TTF', size)) > w - 60: size -= 2
    d.text((cx, y + 46), name, font=F('GARA.TTF', size), fill=ink, anchor='mm')
    d.text((cx, y + 96), 'EAU DE PARFUM', font=F('segoeui.ttf', 20), fill=ink, anchor='mm')
    b = Image.open(f"frontend/public/img/{p['id']}-cut.webp").convert('RGBA'); b = b.crop(b.getbbox())
    h = 640; b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS)
    bx, base = 835, 1215
    sh = Image.new('L', im.size, 0); ImageDraw.Draw(sh).ellipse((bx - b.width * .65, base - 22, bx + b.width * .65, base + 24), fill=150)
    im.paste((10, 8, 6, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(12)))
    im.alpha_composite(b, (bx - b.width // 2, base - h))
    im.convert('RGB').resize((1000, 1250), Image.LANCZOS).save(f"{OUT}box-{p['id']}.webp", 'WEBP', quality=82)
for n in ('him', 'her'):
    im = Image.open(f'brand/ai/mobee-model-{n}.jpg').convert('RGB')
    if n == 'him':  # hide the dark strip the generator left across the label
        col = im.getpixel((262, 838))
        ImageDraw.Draw(im).rectangle((256, 842, 409, 882), fill=col)
    im.resize((1000, 1250), Image.LANCZOS).save(f'{OUT}model-{n}.webp', 'WEBP', quality=84)
