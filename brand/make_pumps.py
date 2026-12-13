# Spray pump seen when the cap is off: a crimp collar with stem, and the head that moves down when pressed.
# Run from repo root. Writes frontend/public/img/pump/{metal}-{base,head}.webp and frontend/src/pumps.json
import json, os
from PIL import Image, ImageDraw, ImageFilter
S = 3; W, H = 400, 520
METAL = {  # horizontal reflections, left to right
    'gold':   [(0, (92, 66, 20)), (.12, (196, 156, 72)), (.27, (255, 240, 184)), (.42, (188, 144, 60)), (.62, (130, 95, 34)), (.76, (246, 214, 134)), (.9, (168, 126, 50)), (1, (86, 60, 18))],
    'silver': [(0, (80, 84, 90)), (.12, (178, 182, 188)), (.27, (255, 255, 255)), (.42, (170, 175, 182)), (.62, (112, 117, 125)), (.76, (232, 236, 240)), (.9, (150, 155, 162)), (1, (74, 78, 84))],
    'black':  [(0, (4, 4, 5)), (.12, (38, 38, 42)), (.27, (130, 130, 138)), (.42, (30, 30, 34)), (.62, (8, 8, 10)), (.76, (70, 70, 76)), (.9, (22, 22, 24)), (1, (3, 3, 4))],
}
def grad(stops, width, height):
    row = Image.new('RGB', (width, 1))
    for x in range(width):
        t = x / max(1, width - 1)
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if a <= t <= b:
                k = (t - a) / (b - a); row.putpixel((x, 0), tuple(round(p + (q - p) * k) for p, q in zip(ca, cb))); break
    return row.resize((width, height))
def cylinder(im, stops, x0, y0, x1, y1, lip):
    """An upright metal cylinder seen slightly from above; lip = half height of its end ellipses."""
    x0, y0, x1, y1, lip = [v * S for v in (x0, y0, x1, y1, lip)]
    m = Image.new('L', im.size, 0); d = ImageDraw.Draw(m)
    d.rectangle((x0, y0, x1, y1), fill=255); d.ellipse((x0, y1 - lip, x1, y1 + lip), fill=255)
    body = Image.new('RGB', im.size); body.paste(grad(stops, x1 - x0 + 1, im.height), (x0, 0)); im.paste(body, (0, 0), m)
    top = Image.new('L', im.size, 0); ImageDraw.Draw(top).ellipse((x0, y0 - lip, x1, y0 + lip), fill=255)
    face = Image.new('RGB', im.size); face.paste(grad(stops[::-1], x1 - x0 + 1, im.height), (x0, 0))
    face = Image.blend(face, Image.new('RGB', im.size, stops[2][1]), .35); im.paste(face, (0, 0), top)
    ImageDraw.Draw(im).arc((x0, y0 - lip, x1, y0 + lip), 0, 180, fill=stops[2][1] + (255,), width=2 * S)
def canvas(): return Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
def save(im, name): im.resize((W, H), Image.LANCZOS).save(f'frontend/public/img/pump/{name}.webp', 'WEBP', quality=92)
os.makedirs('frontend/public/img/pump', exist_ok=True)
for metal, st in METAL.items():
    base = canvas()
    cylinder(base, st, 160, 215, 240, 370, 10)                 # stem
    cylinder(base, st, 118, 340, 282, 392, 18)                 # shoulder of the collar
    cylinder(base, st, 62, 392, 338, 486, 28)                  # crimp collar
    d = ImageDraw.Draw(base)
    for y, c in ((424, st[0][1]), (430, st[2][1]), (466, st[0][1])):
        d.arc((62 * S, (y - 28) * S, 338 * S, (y + 28) * S), 0, 180, fill=c + (255,), width=3 * S)
    save(base, f'{metal}-base')
    head = canvas()
    cylinder(head, st, 112, 62, 288, 245, 30)                  # actuator
    d = ImageDraw.Draw(head)
    d.ellipse((150 * S, 46 * S, 250 * S, 78 * S), fill=tuple(int(v * .72) for v in st[1][1]) + (255,))   # finger dish
    d.ellipse((158 * S, 52 * S, 242 * S, 76 * S), fill=st[1][1] + (255,))
    cx, cy = 238, 128                                          # nozzle
    d.ellipse(((cx - 26) * S, (cy - 26) * S, (cx + 26) * S, (cy + 26) * S), fill=st[0][1] + (255,))
    d.ellipse(((cx - 21) * S, (cy - 21) * S, (cx + 21) * S, (cy + 21) * S), fill=st[2][1] + (255,))
    d.ellipse(((cx - 15) * S, (cy - 15) * S, (cx + 15) * S, (cy + 15) * S), fill=st[3][1] + (255,))
    d.ellipse(((cx - 6) * S, (cy - 6) * S, (cx + 6) * S, (cy + 6) * S), fill=(10, 8, 8, 255))
    save(head, f'{metal}-head')
pumps = {}
for p in json.load(open('backend/data/products.json', encoding='utf-8')):
    im = Image.open(f"frontend/public/img/{p['id']}-cut.webp").convert('RGB'); w, h = im.size
    px = [im.getpixel((int(w * x), int(h * y))) for x in (.3, .4, .5, .6, .7) for y in (.08, .15, .22, .28)]
    r, g, b = [sum(c[i] for c in px) / len(px) for i in range(3)]
    pumps[p['id']] = 'black' if (r + g + b) / 3 < 70 else 'gold' if r - b > 35 else 'silver'
json.dump(pumps, open('frontend/src/pumps.json', 'w'), indent=0)
from collections import Counter; print(Counter(pumps.values()))
