# Box pictures from four studio photographs with blank box and blank label (brand/ai/box).
# The real label art and the box printing are laid onto them in perspective, keeping the photograph's own light.
# Run from the repo root: python brand/make_box_shots.py [id ...]
import json, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

P = json.load(open('backend/data/products.json', encoding='utf-8'))
F = lambda f, s: ImageFont.truetype('C:/Windows/Fonts/' + f, s)
OUT = 'frontend/public/img/gallery/'
# label: top-left, top-middle, top-right, bottom-left, bottom-middle, bottom-right of its inner frame
# face: the box face that carries the print, top-left, top-right, bottom-right, bottom-left
SHOTS = {
    'black': {
        'front': {'label': [(647, 734), (801, 737), (954, 734), (649, 933), (802, 943), (954, 935)], 'face': [(122, 258), (585, 260), (586, 1160), (122, 1158)]},
        'angle': {'label': [(628, 730), (785, 731), (942, 730), (628, 941), (786, 950), (943, 943)], 'face': [(236, 217), (634, 254), (634, 1114), (236, 1147)]},
        'open':  {'label': [(541, 700), (669, 724), (792, 775), (489, 872), (619, 898), (743, 949)], 'face': [(407, 7), (652, 101), (224, 729), (17, 624)]},
        'flat':  {'label': [(742, 673), (871, 716), (1004, 681), (741, 817), (871, 861), (999, 828)], 'face': [(365, 175), (752, 285), (491, 1059), (39, 937)]},
    },
    'white': {                                                    # the women's perfumes
        'front': {'label': [(646, 735), (801, 737), (955, 735), (648, 937), (802, 945), (955, 937)], 'face': [(109, 252), (583, 252), (586, 1161), (111, 1158)]},
        'angle': {'label': [(634, 732), (788, 734), (942, 732), (635, 935), (788, 945), (942, 936)], 'face': [(231, 216), (631, 252), (631, 1122), (231, 1150)]},
        'open':  {'label': [(592, 694), (720, 719), (847, 769), (535, 867), (664, 894), (794, 942)], 'face': [(415, 8), (722, 100), (295, 729), (3, 575)]},
        'flat':  {'label': [(734, 662), (866, 705), (996, 667), (735, 806), (866, 849), (992, 813)], 'face': [(325, 201), (748, 290), (487, 1055), (21, 940)]},
    },
}


def label_art(pid):
    im = Image.open(f'brand/labels/{pid}-label.png').convert('RGB')
    paper = im.getpixel((100, 500))
    d = ImageDraw.Draw(im)
    d.rectangle((300, 850, 1236, 940), fill=paper)          # the size line: this picture stands for the 30 ml
    f, text, gap = F('GARA.TTF', 56), 'EDP | 30ML', 12
    x = 768 - (sum(d.textlength(c, font=f) for c in text) + gap * (len(text) - 1)) / 2
    for c in text:
        d.text((x, 897), c, font=f, fill=(17, 17, 17), anchor='lm')
        x += d.textlength(c, font=f) + gap
    return np.array(im.crop((60, 60, 1476, 964))).astype(np.float32) / np.array(paper, np.float32)


def put_label(img, art, pts):
    tl, tm, tr, bl, bm, br = [np.array(p, np.float32) for p in pts]
    ct, cb = 2 * tm - (tl + tr) / 2, 2 * bm - (bl + br) / 2      # the curve of the glass
    ah, aw = art.shape[:2]
    u = np.linspace(0, 1, 900, dtype=np.float32)[None, :, None]
    v = np.linspace(0, 1, 600, dtype=np.float32)[:, None, None]
    top = (1 - u) ** 2 * tl + 2 * u * (1 - u) * ct + u ** 2 * tr
    bot = (1 - u) ** 2 * bl + 2 * u * (1 - u) * cb + u ** 2 * br
    xy = top * (1 - v) + bot * v
    flat = cv2.resize(art, (900, 600), interpolation=cv2.INTER_AREA)
    big = 3
    layer = np.ones((img.shape[0] * big, img.shape[1] * big, 3), np.float32)
    ix, iy = np.clip(np.round(xy[..., 0] * big).astype(int), 0, layer.shape[1] - 2), np.clip(np.round(xy[..., 1] * big).astype(int), 0, layer.shape[0] - 2)
    for dx in (0, 1):
        for dy in (0, 1):
            layer[iy + dy, ix + dx] = flat
    layer = cv2.resize(layer, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_AREA)
    return img * np.clip(layer, 0, 1.02)


def face_art(name, w, h, colour):
    logo = Image.open('brand/logo-white.png').convert('RGBA')
    logo = logo.crop(logo.getbbox())
    art = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(art)
    gold, cream = ((196, 164, 108), (238, 230, 214)) if colour == 'black' else ((140, 106, 52), (28, 24, 21))
    cx = w // 2
    lw = int(w * .60)
    lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    y = int(h * .30)
    art.paste(Image.new('RGBA', lg.size, cream + (255,)), (cx - lw // 2, y), lg.split()[3])
    y += lg.height + int(h * .05)
    d.line((cx - w * .17, y, cx + w * .17, y), fill=gold, width=4)
    size = int(w * .11)
    while d.textlength(name.upper(), font=F('GARA.TTF', size)) > w * .80:
        size -= 2
    d.text((cx, y + h * .065), name.upper(), font=F('GARA.TTF', size), fill=cream, anchor='mm')
    d.text((cx, y + h * .065 + size), 'E A U   D E   P A R F U M', font=F('segoeui.ttf', int(w * .034)), fill=gold, anchor='mm')
    return np.array(art).astype(np.float32) / 255


def put_face(img, name, quad, colour):
    q = np.array(quad, np.float32)
    w = (np.linalg.norm(q[1] - q[0]) + np.linalg.norm(q[2] - q[3])) / 2
    h = (np.linalg.norm(q[3] - q[0]) + np.linalg.norm(q[2] - q[1])) / 2
    W, H = 900, int(900 * h / w)
    art = face_art(name, W, H, colour)
    M = cv2.getPerspectiveTransform(np.array([(0, 0), (W, 0), (W, H), (0, H)], np.float32), q)
    big = 2
    S = np.diag([big, big, 1]).astype(np.float64)
    layer = cv2.warpPerspective(art, S @ M, (img.shape[1] * big, img.shape[0] * big), flags=cv2.INTER_LINEAR)
    layer = cv2.resize(layer, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_AREA)
    a = layer[..., 3:4]
    lum = cv2.GaussianBlur(img.mean(axis=2), (0, 0), 6)
    mask = np.zeros(lum.shape, np.uint8)
    cv2.fillConvexPoly(mask, q.astype(np.int32), 1)
    shade = np.clip(.45 + .55 * lum / max(np.median(lum[mask == 1]), 1), .62, 1.25)[..., None]
    grain = img - cv2.GaussianBlur(img, (0, 0), 1.2)             # the card's own texture shows through the ink
    ink = np.clip(layer[..., :3] / np.maximum(a, 1e-4) * 255 * shade + grain, 0, 255)
    return img * (1 - a * .96) + ink * a * .96


if __name__ == '__main__':
    only = set(sys.argv[1:])
    photos = {(c, n): np.array(Image.open(f'brand/ai/box/{c}-{n}.png').convert('RGB')).astype(np.float32) for c, s in SHOTS.items() for n in s}
    done = 0
    for p in P:
        if only and p['id'] not in only:
            continue
        colour = 'white' if p['gender'] == 'Women' and 'white' in SHOTS else 'black'
        art = label_art(p['id'])
        for n, s in SHOTS[colour].items():
            img = put_face(put_label(photos[colour, n], art, s['label']), p['name'], s['face'], colour)
            out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).resize((1000, 1250), Image.LANCZOS)
            out.save(OUT + f"box-{p['id']}{'' if n == 'front' else '-' + n}.webp", 'WEBP', quality=86)
        done += 1
    print('done', done)
