# Writes web images and backend/data/products.json from brand/. Run from repo root.
import json
from PIL import Image
path = 'backend/data/products.json'
old = {p['id']: p for p in json.load(open(path, encoding='utf-8'))}
S = lambda s: [x.strip() for x in s.split(',') if x.strip()]
# id | name | family | gender | top | heart | base | one-line story
R = """janan-sports|Janan Sports|Fresh|Men|Bergamot, Lemon, Pineapple, Marine Notes|Rose, Jasmine, Geranium|Cedarwood, Patchouli, Tonka, Musk|An aquatic, sporty fresh scent with citrus and pineapple over soft woods.
creed-aventus|Creed Aventus|Fresh|Men|Pineapple, Bergamot, Blackcurrant, Apple|Birch, Patchouli, Jasmine|Musk, Oakmoss, Ambergris, Vanilla|Bright fruit up top, a smoky birch heart and a mossy, musky finish.
janan-gold|Janan Gold|Oriental|Men|Red Apple, Pineapple|White Florals, Patchouli|Leather, Oakmoss, Smoke|A fruity opening that settles into leather, moss and a little smoke.
dior-sauvage|Dior Sauvage|Fresh|Men|Bergamot, Pepper|Lavender, Sichuan Pepper, Geranium|Ambroxan, Cedar, Labdanum|Peppery bergamot over ambroxan: fresh, bold and easy to wear.
office-for-men|Office for Men|Fresh|Men|Bergamot, Orris|Jasmine, Ambroxan|Woods, Musk, Patchouli|A clean, quiet scent made for long working days.
tuscan-leather|Tuscan Leather|Woody|Unisex|Saffron, Raspberry, Thyme|Olibanum, Night Blooming Jasmine|Leather, Black Suede, Amberwood|Raspberry and saffron over rich black suede and leather.
silk-musk|Silk Musk|Musk|Unisex|Aldehydes, Neroli|Iris, White Musk, Cashmeran|Sandalwood, Benzoin|A soft veil of white musk that stays close to the skin.
one-million|One Million|Oriental|Men|Blood Mandarin, Peppermint|Cinnamon, Rose|Leather, Amber|Spicy, sweet and warm, with cinnamon over amber leather.
afnan-9pm|Afnan 9PM|Oriental|Men|Apple, Cinnamon, Lavender, Bergamot|Orange Blossom, Lily of the Valley|Vanilla, Tonka, Amber, Patchouli|A sweet night-time scent of apple, cinnamon and vanilla.
dunhill-desire|Dunhill Desire|Woody|Men|Apple, Lemon, Bergamot|Rose, Patchouli, Teak Wood|Musk, Vanilla|Crisp fruit, rose and teak with a warm vanilla finish.
oud-ispahan|Oud Ispahan|Oriental|Unisex|Labdanum|Damask Rose|Oud, Sandalwood, Patchouli|Damask rose wrapped in smoky oud.
reef-33|Reef 33|Woody|Unisex|Saffron|Rosemary|Oud|A bold saffron and oud blend with a green rosemary heart.
arabian-tonka|Arabian Tonka|Oriental|Unisex|Saffron, Bergamot|Bulgarian Rose, Oud|Tonka Bean, Brown Sugar, Amber, White Musk|Sweet tonka and brown sugar over oud and rose.
santal-33|Santal 33|Woody|Unisex|Cardamom, Violet|Iris, Papyrus, Ambrox|Sandalwood, Cedarwood, Leather|Smoky sandalwood with cardamom, iris and leather.
black-oud|Black Oud|Woody|Unisex|Lemon, Mandarin, Oud, Saffron|Rose, Patchouli|Leather, Guaiac Wood, Sandalwood, White Musk|A dry, leathery oud with rose and saffron.
white-oud|White Oud|Oriental|Unisex|Bergamot, Lemon, Cardamom, Lavender|Oud, Rose, Jasmine|Amber, Vanilla, Sandalwood, White Musk|A creamy, softer oud with vanilla and amber.
pacific-chill|Pacific Chill|Fresh|Unisex|Blackcurrant, Citron, Lemon, Mint|Basil, Coriander, Carrot Seed|Ambrette|A cool citrus and herb refresher built around blackcurrant.
david-beckham|David Beckham|Fresh|Men|Bergamot, Grapefruit, Mandarin Leaf|Pimento, Star Anise, Cardamom|Vetiver, Patchouli, White Amber|Citrus and spice over vetiver.
black-ice|Black Ice|Fresh|Men|||Vanilla, Tonka, Musk|A cool scent that dries down to vanilla, tonka and musk.
cartier-pasha|Cartier Pasha|Fresh|Men|Mint, Mandarin, Anise, Lavender|Oakmoss, Clary Sage|Sandalwood, Cedarwood, Patchouli, Amber|A classic aromatic of mint and lavender over woods.
ombre-leather|Ombre Leather|Woody|Unisex|Cardamom|Black Leather, Jasmine Sambac|Patchouli, White Moss, Amber|Supple leather with cardamom, jasmine and moss.
thomas-kosmala-4|Thomas Kosmala No. 4|Oriental|Unisex|Bitter Orange Blossom, Lemon Zest|Aromatic Spices|Woods, Amber, Musk, Vanilla|Orange blossom and lemon over warm amber.
acqua-profondo|Acqua Profondo|Fresh|Men|Marine Notes, Green Mandarin|Lavender, Rosemary, Cypress|Patchouli, Musk, Amber|A deep marine scent with aromatic herbs.
romantic-coffee|Romantic Coffee|Oriental|Unisex||||A warm, coffee-inspired scent.
red-tobacco|Red Tobacco|Woody|Unisex||||
gucci-rush|Gucci Rush|Oriental|Women|Gardenia, Freesia|Jasmine, Turkish Rose|Vanilla, Patchouli, Vetiver|Bright florals on a sweet vanilla and patchouli base.
gucci-flora|Gucci Flora|Musk|Women|Pear Blossom|White Gardenia, Jasmine|Brown Sugar, Patchouli|A sweet white floral led by gardenia.
jadore|J'adore|Fresh|Women|Ylang-Ylang|Damask Rose, Jasmine|Tuberose|A radiant floral bouquet of ylang-ylang, rose and jasmine.
miss-dior|Miss Dior|Musk|Women|||Vanilla|A soft, sensual floral with a touch of vanilla."""
WEAR = {'Fresh':'Daytime, office and warm weather.','Woody':'Evenings and cooler months.','Oriental':'Dinners, weddings and winter nights.','Musk':'Every day, whenever you want something soft.'}
import ast
from PIL import ImageDraw, ImageFilter, ImageFont
TINT = ast.literal_eval(open('brand/testers/make_testers.py', encoding='utf-8').read().split('P = ')[1].split('# size')[0])
def relabel(im):
    # replace the "EDP | 50ML" line on the label with 30ML
    x0, y0, x1, y1 = 400, 850, 722, 958
    px = im.crop((x0, y0, x1, y1)).convert('L'); W, H = px.size
    rows = [y for y in range(H) if 3 <= sum(px.getpixel((x, y)) < 150 for x in range(W)) < W*.6]
    groups = []
    for y in rows:
        if groups and y - groups[-1][-1] <= 1: groups[-1].append(y)
        else: groups.append([y])
    line = [g for g in groups if 5 <= len(g) <= 26][-1]
    xs = [x for x in range(W) for y in line if px.getpixel((x, y)) < 170]
    bx = (x0+min(xs), y0+line[0], x0+max(xs)+1, y0+line[-1]+1)
    d = ImageDraw.Draw(im); paper = im.getpixel((bx[0]-8, (bx[1]+bx[3])//2))
    d.rectangle([bx[0]-4, bx[1]-3, bx[2]+4, bx[3]+3], fill=paper)
    cap = bx[3]-bx[1]; font = ImageFont.truetype('C:/Windows/Fonts/GARA.TTF', round(cap*1.5))
    text, gap = 'EDP  |  30ML', (bx[2]-bx[0])
    widths = [d.textlength(c, font=font) for c in text]; track = max(0, (gap-sum(widths))/(len(text)-1))
    x = (bx[0]+bx[2])/2 - (sum(widths)+track*(len(text)-1))/2
    for c, cw in zip(text, widths):
        d.text((x, bx[3]), c, font=font, fill=(35,32,30), anchor='ls'); x += cw+track
    return im
def small(src, dst):
    # 30 ml = the same bottle, drawn smaller, standing on the same baseline
    im = relabel(Image.open(src).convert('RGB')); w, h = im.size; k = .8; base = int(h*.86)
    bg = Image.new('RGB', (w, h), im.getpixel((8, 8)))
    sm = im.resize((int(w*k), int(h*k)), Image.LANCZOS)
    m = Image.new('L', sm.size, 0); ImageDraw.Draw(m).rectangle([40, 30, sm.width-40, sm.height-30], fill=255)
    bg.paste(sm, ((w-sm.width)//2, int(base - base*k)), m.filter(ImageFilter.GaussianBlur(18)))
    bg.resize((800,1000), Image.LANCZOS).save(dst, 'WEBP', quality=84)
def web(src, dst):
    Image.open(src).convert('RGB').resize((800,1000), Image.LANCZOS).save(dst, 'WEBP', quality=84)
out = []
for row in R.split('\n'):
    pid, name, fam, gen, top, heart, base, story = row.split('|')
    p = dict(old.get(pid, {}))
    if not p:
        p = {'id':pid,'name':name,'family':fam,'gender':gen,'story':story,'wear':WEAR[fam],'top':S(top),'heart':S(heart),'base':S(base),
             'tagline':' · '.join((S(top)[:1]+S(heart)[:1]+S(base)[:1])) or 'Coffee · Warm · Sweet'}
    p.update(price=3500, price30=2000, t10=650, t5=350,
             img=f'img/{pid}.webp', img30=f'img/{pid}-30ml.webp', color=TINT[pid][1], img5=f'img/{pid}-5ml.webp', img10=f'img/{pid}-10ml.webp')
    web(f'brand/shots/shot-{pid}.png', 'frontend/public/'+p['img'])
    small(f'brand/shots/shot-{pid}.png', 'frontend/public/'+p['img30'])
    for ml in (5,10): web(f'brand/testers/{pid}-{ml}ml.png', f'frontend/public/img/{pid}-{ml}ml.webp')
    out.append(p)
json.dump(out, open(path,'w',encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(out), 'products')
exec(open('brand/apply_notes.py', encoding='utf-8').read())   # verified notes win over the rows above
