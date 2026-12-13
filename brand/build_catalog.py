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
             img=f'img/{pid}.webp', img5=f'img/{pid}-5ml.webp', img10=f'img/{pid}-10ml.webp')
    web(f'brand/shots/shot-{pid}.png', 'frontend/public/'+p['img'])
    for ml in (5,10): web(f'brand/testers/{pid}-{ml}ml.png', f'frontend/public/img/{pid}-{ml}ml.webp')
    out.append(p)
json.dump(out, open(path,'w',encoding='utf-8'), indent=1, ensure_ascii=False)
print(len(out), 'products')
