# Home slider artwork: our own bottle, tilted, on light streaks and bokeh. Headlines are real text in the page.
# Run from repo root. Writes frontend/public/img/slides/{id}.webp (1920x800) and {id}-m.webp (900x1125).
import os, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
# id: (deep, mid, warm light, streak)
LOOK = {
    'tuscan-leather': ((28, 3, 6), (112, 14, 24), (255, 196, 120), (255, 70, 60)),
    'gucci-flora':    ((46, 8, 34), (176, 52, 104), (255, 214, 224), (255, 128, 180)),
    'creed-aventus':  ((2, 16, 18), (10, 84, 80), (240, 214, 148), (60, 220, 190)),
    'miss-dior':      ((22, 8, 40), (100, 50, 134), (255, 210, 196), (190, 140, 255)),
}
def glow(size, box, color, alpha, blur):
    layer = Image.new('RGBA', size, color + (0,)); m = Image.new('L', size, 0)
    ImageDraw.Draw(m).ellipse(box, fill=alpha); layer.putalpha(m.filter(ImageFilter.GaussianBlur(blur))); return layer
def scene(pid, W, H, bx, by, bh, tilt):
    deep, mid, warm, streak = LOOK[pid]; r = random.Random(pid)
    im = Image.new('RGBA', (W, H), deep + (255,))
    im.alpha_composite(glow((W, H), (W * -.15, H * -.35, W * .72, H * 1.15), mid, 255, W // 11))
    im.alpha_composite(glow((W, H), (W * -.22, H * -.45, bx + W * .04, H * .72), warm, 200, W // 14))
    im.alpha_composite(glow((W, H), (bx - bh * .75, by - bh * 1.15, bx + bh * .75, by + bh * .1), (255, 244, 232), 150, W // 22))
    for _ in range(34):                       # bokeh, mostly around the light
        x, y, s = r.uniform(-.02, .34) * W, r.uniform(-.05, .6) * H, r.uniform(.012, .06) * W
        im.alpha_composite(glow((W, H), (x, y, x + s, y + s), warm, r.randint(40, 120), s / 7))
    streaks = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0))
    for i in range(46):                       # long soft light trails behind the bottle
        y, x, ln, th = H + r.gauss(0, H * .26), r.uniform(0, W * 1.3), r.uniform(W * .25, W * .9), r.uniform(1.5, 11)
        ImageDraw.Draw(streaks).ellipse((x, y, x + ln, y + th), fill=(streak if i % 3 else warm) + (r.randint(45, 150),))
    streaks = streaks.filter(ImageFilter.GaussianBlur(W / 420)).rotate(5, Image.BICUBIC).crop((W // 2, H // 2, W // 2 + W, H // 2 + H))
    im.alpha_composite(streaks)
    floor = Image.new('L', (1, H), 0)         # glossy floor below the bottle
    for y in range(H): floor.putpixel((0, y), 0 if y < by - 6 else min(150, int((y - by + 6) * 2.2)))
    shade = Image.new('RGBA', (W, H), deep + (0,)); shade.putalpha(floor.resize((W, H))); im.alpha_composite(shade)
    b = Image.open(f'frontend/public/img/{pid}-cut.webp').convert('RGBA'); b = b.crop(b.getbbox())
    b = b.resize((round(b.width * bh / b.height), bh), Image.LANCZOS).rotate(tilt, Image.BICUBIC, expand=True)
    x, y = round(bx - b.width / 2), round(by - b.height + bh * .02)
    ref = b.transpose(Image.FLIP_TOP_BOTTOM)
    fade = Image.new('L', (1, ref.height), 0)
    for i in range(ref.height): fade.putpixel((0, i), max(0, int(105 * (1 - i / (ref.height * .45)))))
    ref.putalpha(ImageChops.multiply(ref.getchannel('A'), fade.resize(ref.size)))
    im.alpha_composite(glow((W, H), (bx - bh * .34, by - 26, bx + bh * .34, by + 30), (0, 0, 0), 190, 16))
    ry = y + b.height - round(bh * .03)
    im.alpha_composite(ref.filter(ImageFilter.GaussianBlur(2.2)).crop((0, 0, ref.width, max(1, min(ref.height, H - ry)))), (x, ry))
    halo = Image.new('RGBA', (W, H), warm + (0,)); m = Image.new('L', (W, H), 0); m.paste(b.getchannel('A'), (x, y))
    halo.putalpha(m.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * .55))); im.alpha_composite(halo)
    im.alpha_composite(b, (x, y))
    im.alpha_composite(glow((W, H), (bx - bh, by - bh * .55, bx + bh, by - bh * .5), (255, 255, 255), 90, 14))   # flare across
    return im.convert('RGB')
os.makedirs('frontend/public/img/slides', exist_ok=True)
for n, pid in enumerate(LOOK):
    tilt = -11 if n % 2 == 0 else 11
    scene(pid, 1920, 800, 500, 672, 560, tilt).save(f'frontend/public/img/slides/{pid}.webp', 'WEBP', quality=84)
    scene(pid, 900, 1125, 450, 690, 520, tilt).save(f'frontend/public/img/slides/{pid}-m.webp', 'WEBP', quality=82)
