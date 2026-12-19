# Adds the perfumes of December 2026: catalogue rows and every picture a product needs. Run from repo root.
# Safe to run again: rows are replaced by id and only the new perfumes' pictures are written.
import json, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = lambda s: [x.strip() for x in s.split(',')]
# id, name, family, gender, oud, cap, liquid, photo to start from, hue turn (degrees), longevity, sillage, top, heart, base, story
NEW = [
 ('rasasi-romance', 'Rasasi Romance', 'Musk', 'Women', 0, 'black', '#e58a8f', 'tuscan-leather', -28, 7, 6,
  'Raspberry, Peach, Apricot', 'Jasmine, Rose', 'Sandalwood, Musk, Amber', 'Soft fruit over jasmine and rose, settling into a warm, powdery musk.'),
 ('dior-poison', 'Dior Poison', 'Oriental', 'Women', 0, 'black', '#8a4a86', 'red-tobacco', -48, 9, 8,
  'Plum, Coriander, Orange Blossom', 'Tuberose, Jasmine, Rose', 'Vanilla, Amber, Sandalwood', 'A rich, spicy floral: plum and coriander, a heady tuberose heart and a warm amber vanilla base.'),
 ('good-girl', 'Good Girl', 'Oriental', 'Women', 0, 'black', '#a5622e', 'red-tobacco', 9, 8, 7,
  'Almond, Coffee, Bergamot', 'Tuberose, Jasmine Sambac', 'Tonka Bean, Cacao, Vanilla', 'Sweet almond and coffee, white flowers and a tonka and cacao finish.'),
 ('coco-chanel', 'Coco Chanel', 'Oriental', 'Women', 0, 'silver', '#e3c39a', 'santal-33', 0, 8, 7,
  'Orange, Bergamot', 'Rose, Jasmine', 'Patchouli, Vanilla, White Musk', 'Bright orange, a rose and jasmine heart and an elegant patchouli vanilla base.'),
 ('gucci-bloom', 'Gucci Bloom', 'Musk', 'Women', 0, 'silver', '#f5bcc4', 'silk-musk', 0, 7, 6,
  'Rangoon Creeper', 'Tuberose, Jasmine', 'Orris Root, Musk', 'A full white floral of tuberose and jasmine on a soft orris and musk base.'),
 ('ysl-libre', 'YSL Libre', 'Oriental', 'Women', 0, 'gold', '#f6c27a', 'thomas-kosmala-4', 0, 8, 7,
  'Tangerine, Neroli, Lavender', 'Orange Blossom, Jasmine Sambac', 'Vanilla, White Musk', 'Lavender and orange blossom with tangerine, warmed by vanilla and white musk.'),
 ('black-opium', 'Black Opium', 'Oriental', 'Women', 0, 'gold', '#8a5a39', 'romantic-coffee', 0, 8, 8,
  'Pink Pepper, Pear', 'Coffee, Orange Blossom, Jasmine', 'Vanilla, Patchouli', 'Coffee and vanilla with white flowers: sweet, dark and made for evenings.'),
 ('lv-imagination', 'LV Imagination', 'Fresh', 'Men', 0, 'silver', '#d5ecf6', 'office-for-men', 0, 7, 7,
  'Bergamot, Citron, Neroli', 'Ginger, Cinnamon', 'Black Tea, Ambrox', 'Clean citrus and black tea over ambrox: fresh, bright and polished.'),
 ('khamrah-qahwa', 'Khamrah Qahwa', 'Oriental', 'Unisex', 0, 'gold', '#b9692a', 'janan-gold', 0, 9, 8,
  'Cinnamon, Cardamom, Ginger', 'Praline, Candied Fruits', 'Coffee, Tonka Bean, Vanilla, Benzoin', 'Spiced praline and coffee over tonka and vanilla, warm and sweet.'),
 ('bleu-de-chanel', 'Bleu de Chanel', 'Fresh', 'Men', 0, 'silver', '#4a62a8', 'janan-sports', 0, 8, 7,
  'Grapefruit, Lemon, Mint, Pink Pepper', 'Ginger, Nutmeg, Jasmine', 'Incense, Cedar, Sandalwood', 'Citrus and mint over ginger, with a smooth incense and woods base.'),
 ('kouros', 'Kouros', 'Woody', 'Men', 0, 'silver', '#e4ecb4', 'cartier-pasha', 0, 9, 8,
  'Aldehydes, Artemisia, Coriander, Bergamot', 'Carnation, Patchouli, Jasmine', 'Leather, Honey, Musk', 'A bold classic: green herbs, spice and a leathery musk that lasts.'),
 ('hawas-ice', 'Hawas Ice', 'Fresh', 'Men', 0, 'silver', '#8fc0e0', 'black-ice', 0, 8, 8,
  'Apple, Lemon, Bergamot, Star Anise', 'Plum, Orange Blossom, Cardamom', 'Musk, Amber, Driftwood', 'Icy apple and citrus with a sweet marine trail, built for heat.'),
 ('clive-christian-1872', 'Clive Christian 1872', 'Woody', 'Men', 0, 'silver', '#eaddab', 'creed-aventus', 0, 8, 7,
  'Petitgrain, Bergamot, Lime', 'Clary Sage, Jasmine, Neroli', 'Cedarwood, Patchouli, Musk', 'A refined citrus woody: petitgrain and clary sage over cedar and musk.'),
 ('terre-d-hermes', "Terre d'Hermes", 'Woody', 'Men', 0, 'gold', '#e9a93a', 'one-million', 0, 8, 7,
  'Orange, Grapefruit', 'Flint, Pepper, Geranium', 'Vetiver, Cedar, Benzoin', 'Orange and grapefruit, a mineral flint heart and dry vetiver and cedar.'),
 ('ganymede', 'Ganymede', 'Woody', 'Unisex', 0, 'silver', '#8fa0b5', 'acqua-profondo', 0, 9, 8,
  'Mandarin, Saffron', 'Violet, Osmanthus', 'Akigalawood, Immortelle, Suede', 'Mineral and leathery: saffron and mandarin, violet and a salty woody base.'),
 ('oud-intense', 'Oud Intense', 'Woody', 'Unisex', 1, 'black', '#5a3b28', 'black-oud', 14, 9, 9,
  'Saffron, Raspberry', 'Rose, Patchouli', 'Oud, Amber, Leather', 'Deep oud and amber with saffron and rose, for people who like it strong.'),
 ('royal-musk', 'Royal Musk', 'Musk', 'Unisex', 1, 'silver', '#f3e6c4', 'silk-musk', 30, 7, 6,
  'Rose, Pink Pepper, Lily of the Valley', 'Violet, Rose', 'White Musk, Amber, Patchouli', 'A clean, soft musk with a touch of rose and amber.'),
 ('ghilaf-e-kaaba', 'Ghilaf e Kaaba', 'Oriental', 'Unisex', 1, 'gold', '#8a4a2c', 'arabian-tonka', -8, 9, 7,
  'Saffron, Rose', 'Oud, Amber', 'Sandalwood, Musk', 'A traditional blend of saffron, rose, oud and sandalwood, calm and devotional.'),
 ('royal-oud', 'Royal Oud', 'Woody', 'Unisex', 1, 'gold', '#e8a53c', 'reef-33', 0, 8, 7,
  'Pink Pepper, Lemon, Bergamot', 'Cedar, Galbanum, Angelica', 'Oud, Sandalwood, Musk', 'Peppery and woody: cedar in the heart and a smooth oud underneath.'),
 ('oud-maracuja', 'Oud Maracuja', 'Oriental', 'Unisex', 1, 'gold', '#c0603a', 'oud-ispahan', -10, 9, 8,
  'Passion Fruit, Saffron, Rose', 'Oud, Patchouli, Benzoin', 'Leather, Vanilla, Labdanum', 'Juicy passion fruit against dark oud and leather.'),
 ('oud-wood', 'Oud Wood', 'Woody', 'Unisex', 1, 'black', '#6b4a36', 'black-oud', 0, 8, 7,
  'Rosewood, Cardamom, Pink Pepper', 'Oud, Sandalwood, Vetiver', 'Tonka Bean, Amber', 'Smooth, smoky oud with rosewood, cardamom and sandalwood.'),
]
ALSO_OUD = ('oud-ispahan', 'black-oud', 'white-oud', 'reef-33')
WEAR = {'Fresh': 'Daytime, office and warm weather.', 'Woody': 'Evenings and cooler months.',
        'Oriental': 'Dinners, weddings and winter nights.', 'Musk': 'Every day, whenever you want something soft.'}
IDS = [r[0] for r in NEW]
FONT = 'C:/Windows/Fonts/GARA.TTF'
tmp = tempfile.mkdtemp()

def src(path): return open(path, encoding='utf-8').read()
def cut(text, start, end):
    a = text.index(start); return text[a:text.index(end, a)]
def run(code, cwd='.'):
    old = os.getcwd(); os.chdir(cwd)
    try: exec(compile(code, 'generated', 'exec'), {'__name__': 'generated'})
    finally: os.chdir(old)

# ---- catalogue ----
path = 'backend/data/products.json'
rows = [p for p in json.load(open(path, encoding='utf-8')) if p['id'] not in IDS]
for p in rows:
    if p['id'] in ALSO_OUD: p['oud'] = True
for pid, name, fam, gen, oud, cap, col, base, hue, lon, sil, top, heart, bot, story in NEW:
    p = dict(id=pid, name=name, family=fam, gender=gen, price=3500, price30=2000, badge='New', img=f'img/{pid}.webp',
             tagline=' · '.join((S(top)[0], S(heart)[0], S(bot)[0])), story=story, wear=WEAR[fam],
             top=S(top), heart=S(heart), base=S(bot), longevity=lon, sillage=sil, t5=350, t10=650,
             img5=f'img/{pid}-5ml.webp', img10=f'img/{pid}-10ml.webp', img30=f'img/{pid}-30ml.webp', color=col)
    if oud: p['oud'] = True
    rows.append(p)
json.dump(rows, open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)

# ---- label artwork ----
logo = Image.open('brand/logo-black.png').convert('RGBA'); logo = logo.crop(logo.getbbox())
def fit(d, text, size, width):
    while d.textlength(text, font=ImageFont.truetype(FONT, size)) > width: size -= 2
    return ImageFont.truetype(FONT, size)
for r in NEW:
    L = Image.new('RGB', (1536, 1024), (251, 251, 249)); d = ImageDraw.Draw(L)
    d.rectangle((0, 0, 1535, 1023), outline=(17, 17, 17), width=18); d.rectangle((52, 52, 1483, 971), outline=(17, 17, 17), width=3)
    lg = logo.resize((540, round(logo.height * 540 / logo.width)), Image.LANCZOS); L.paste(lg, (498, 106), lg)
    d.text((768, 596), r[1].upper(), font=fit(d, r[1].upper(), 180, 1300), fill=(17, 17, 17), anchor='mm')
    f = ImageFont.truetype(FONT, 56); line = 'E D P   |   5 0 M L'
    d.text((768, 896), line, font=f, fill=(17, 17, 17), anchor='mm')
    L.save(f'brand/labels/{r[0]}-label.png')

# ---- 50 ml studio shots and testers, with the same code the first range used ----
P = {r[0]: (r[1], r[6]) for r in NEW}
t = src('brand/testers/make_testers.py')
run(t[:t.index('P = ')] + f'P = {P!r}\n' + t[t.index('# size'):], 'brand')
s = src('brand/shots/make_shots.py')
s = s[:s.index('from PIL import Image\nids')] if 'from PIL import Image\nids' in s else s[:s.index("print(len(CAP)")]
s = re.sub(r"P = ast\.literal_eval\(.*\n", lambda m: f'P = {P!r}\n', s)
s = re.sub(r"CAP = \{.*?\}\n(?=body)", lambda m: 'CAP = %r\n' % {r[0]: r[5] for r in NEW}, s, flags=re.S)
run(s, 'brand')

# ---- web sizes ----
b = src('brand/build_catalog.py').replace('\r\n', '\n')
env = {}
exec('from PIL import Image, ImageDraw, ImageFilter, ImageFont\n' + cut(b, 'def relabel', 'out = []'), env)
for pid in IDS:
    env['web'](f'brand/shots/shot-{pid}.png', f'frontend/public/img/{pid}.webp')
    env['small'](f'brand/shots/shot-{pid}.png', f'frontend/public/img/{pid}-30ml.webp')
    for ml in (5, 10): env['web'](f'brand/testers/{pid}-{ml}ml.png', f'frontend/public/img/{pid}-{ml}ml.webp')

# ---- cut-outs, tester scenes, notes cards, box shots ----
c = src('brand/make_cutouts.py')
c = re.sub(r"IDS = \[.*\n", lambda m: f"IDS = {[i + s for i in IDS for s in ('', '-30ml')]!r}\n", c)
c = c[:c.index('sheet = Image.new')]
run(c)
t = src('brand/make_testers.py').replace('\r\n', '\n')
a = t.index('for fam, pid in'); z = t.index('caps = {}')
t = t[:a] + t[z:]                                   # the stage backdrops stay as they are
t = t.replace('for p in P:\n', f'for p in [x for x in P if x["id"] in {IDS!r}]:\n')
run(t)
for script in ('brand/make_cards.py', 'brand/make_gallery.py'):
    k = src(script).replace('\r\n', '\n')
    k = k.replace('for p in P:\n', f'for p in [x for x in P if x["id"] in {IDS!r}]:\n')
    run(k)
pumps = json.load(open('frontend/src/pumps.json', encoding='utf-8'))
pumps.update({r[0]: r[5] for r in NEW})
json.dump(pumps, open('frontend/src/pumps.json', 'w', encoding='utf-8', newline='\n'), indent=1)

# ---- realistic photos: an existing photo of our bottle with only the name on the label changed ----
def label_box(im):
    """The paper inside the label's thin border: the biggest pale area of the right size in the middle."""
    m = Image.new('L', im.size, 0)
    px, mp = im.load(), m.load()
    for y in range(350, 1000):
        for x in range(200, 800):
            r, g, b = px[x, y]
            if min(r, g, b) > 165 and max(r, g, b) - min(r, g, b) < 45: mp[x, y] = 255
    best = None
    for y in range(480, 880, 12):
        for x in range(420, 600, 12):
            if m.getpixel((x, y)) != 255: continue
            ImageDraw.floodfill(m, (x, y), 128)
            region = m.point(lambda v: 255 if v == 128 else 0)
            x0, y0, x1, y1 = region.getbbox(); area = region.histogram()[255]
            if 200 < x1 - x0 < 460 and 130 < y1 - y0 < 330 and (not best or area > best[0]): best = (area, (x0, y0, x1, y1))
            ImageDraw.floodfill(m, (x, y), 64)
    if not best: raise SystemExit('no label found')
    return best[1]

def rename(im, name):
    """Paint out the old name and write the new one. Rows are fixed shares of the label: logo above, size line below."""
    x0, y0, x1, y1 = label_box(im)
    g = im.convert('L'); H = y1 - y0
    paper = sorted(g.crop((x0, y0, x1, y1)).getdata())[(x1 - x0) * H // 2]
    a, b = y0 + round(H * .44), y0 + round(H * .73)
    mid = (x0 + x1) // 2
    def edge(y, step):                                  # walk from the middle to where the paper ends on this row
        x = mid
        while abs(x + step - mid) < 190 and g.getpixel((x + step, y)) > paper - 32: x += step
        return x
    l = x0 + 2                                           # the left edge is found reliably; a long old name can cut x1 short
    r = max(x1, 1000 - x0) - 2                           # so mirror it. Wider is safe: column painting keeps the border
    centre = (x0 + x1) // 2 if x1 > 600 else 500
    rows = [y for y in range(a, b) if sum(g.getpixel((x, y)) < paper - 70 for x in range(l + 6, r - 6)) >= 2]
    top, bot = (rows[0], rows[-1]) if rows else (y0 + round(H * .52), y0 + round(H * .64))
    for x in range(l, r + 1):
        u, v = im.getpixel((x, a - 1)), im.getpixel((x, b + 1))
        for y in range(a, b + 1):
            k = (y - a) / (b - a); im.putpixel((x, y), tuple(round(u[i] * (1 - k) + v[i] * k) for i in range(3)))
    W, T = (r - l) * 4, 90 * 4
    layer = Image.new('L', (W, T), 0); d = ImageDraw.Draw(layer)
    size = min(round((bot - top + 1) * 4 / .66), round(H * .17 * 4))
    cx = (centre - l) * 4
    d.text((cx, T / 2), name.upper(), font=fit(d, name.upper(), size, 2 * min(cx, W - cx) * .86), fill=255, anchor='mm', stroke_width=1)
    layer = layer.resize((r - l, T // 4), Image.LANCZOS)
    im.paste(Image.new('RGB', layer.size, (28, 24, 22)), (l, (top + bot) // 2 - layer.height // 2), layer)
    return (l - 4, y0 - 4, r + 4, y1 + 4)

def turn(im, deg):
    h, s, v = im.convert('HSV').split()
    return Image.merge('HSV', (h.point(lambda x: (x + round(deg * 256 / 360)) % 256), s.point(lambda x: round(x * .72)), v)).convert('RGB')

for pid, name, fam, gen, oud, cap, col, base, hue, *_ in NEW:
    im = Image.open(f'frontend/public/img/photo/{base}.webp').convert('RGB').resize((1000, 1250), Image.LANCZOS)
    box = rename(im, name)
    if hue:
        label = im.crop(box); im = turn(im, hue); im.paste(label, box[:2])
    im.save(f'frontend/public/img/photo/{pid}.webp', 'WEBP', quality=84)
    im.resize((800, 1000), Image.LANCZOS).save(f'frontend/public/img/card/{pid}.webp', 'WEBP', quality=84)

# ---- banner for the Oud collection ----
def feather(im, edge=90):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rectangle((edge, -edge, im.width - edge // 2, im.height + edge), fill=255)
    return m.filter(ImageFilter.GaussianBlur(edge / 2))
ban = Image.new('RGB', (1536, 700), (8, 4, 2))
for name, x in (('oud-ispahan', 560), ('black-oud', 1000)):
    ph = Image.open(f'frontend/public/img/photo/{name}.webp').convert('RGB').resize((600, 750), Image.LANCZOS).crop((0, 25, 600, 725))
    ban.paste(ph, (x, 0), feather(ph))
ban.save('frontend/public/img/banners/oud.webp', 'WEBP', quality=84)
m = Image.new('RGB', (976, 700), (8, 4, 2))
for name, x in (('oud-ispahan', -30), ('black-oud', 450)):
    ph = Image.open(f'frontend/public/img/photo/{name}.webp').convert('RGB').resize((560, 700), Image.LANCZOS)
    m.paste(ph, (x, 0), feather(ph, 60))
m.save('frontend/public/img/banners/oud-m.webp', 'WEBP', quality=84)
print(len(rows), 'perfumes,', len(NEW), 'new')
