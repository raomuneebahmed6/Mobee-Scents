# Verified notes of the original fragrances (checked by web search, 2026-12-13). Run from repo root.
import json
path = 'backend/data/products.json'
S = lambda s: [x.strip() for x in s.split(',') if x.strip()]
# id: (top, heart, base, story or None to keep)
N = {
 'miss-dior': ('Iris, Peony, Lily of the Valley', 'Rose, Apricot, Peach', 'Vanilla, Musk, Tonka Bean, Sandalwood, Benzoin',
                'A soft floral bouquet: iris, peony and lily of the valley, a rose, apricot and peach heart, and a warm vanilla and musk base.'),
 'janan-sports': ('Bergamot, Lemon, Pineapple, Blackcurrant, Marine Notes', 'Rose, Geranium, Jasmine, Lily of the Valley', 'Cedarwood, Patchouli, Ambergris, Tonka, Musk', None),
 'creed-aventus': ('Pineapple, Bergamot, Blackcurrant, Apple', 'Birch, Patchouli, Jasmine', 'Musk, Oakmoss, Ambergris, Vanilla', None),
 'janan-gold': ('Red Apple, Bergamot, Blackcurrant, Pineapple', 'Jasmine, Rose, Birch, Patchouli', 'Amber, Vanilla, Musk, Leather, Oakmoss',
                'A woody aromatic with a fruity opening of red apple and pineapple, a birch and patchouli heart, and a warm base of amber, leather and oakmoss.'),
 'dior-sauvage': ('Calabrian Bergamot, Pepper', 'Sichuan Pepper, Lavender, Star Anise, Nutmeg', 'Ambroxan, Vanilla', None),
 'tuscan-leather': ('Saffron, Raspberry, Thyme', 'Olibanum, Jasmine', 'Leather, Black Suede, Amber, Woods',
                'A rich leather scent: saffron, raspberry and thyme up top, olibanum and jasmine in the heart, and leather, black suede and amber in the base.'),
 'silk-musk': ('Aldehydes, Neroli', 'Iris, White Musk, Cashmeran', 'Sandalwood, Benzoin',
                'A soft, skin-close musk: clean aldehydes and neroli, powdery iris and white musk, resting on sandalwood and benzoin.'),
 'dunhill-desire': ('Apple, Neroli, Bergamot, Lemon', 'Rose, Teak Wood, Patchouli', 'Vanilla, Musk, Labdanum', None),
 'david-beckham': ('Grapefruit, Bergamot, Mandarin Leaf', 'Cardamom, Star Anise, Red Pimento', 'Vetiver, White Amber, Patchouli',
                'Grapefruit and bergamot over cardamom and star anise, finishing on vetiver and white amber.'),
 'black-ice': ('Cardamom, Bergamot', 'Vetiver, Nutmeg, Cashmeran', 'Vanilla, Tonka Bean, Musk',
                'Cool cardamom and bergamot, a vetiver and nutmeg heart, and a smooth vanilla, tonka and musk dry down.'),
 'romantic-coffee': ('Nutmeg, Apple, Cassis', 'Jasmine, Sandalwood', 'Coffee, Vanilla, Musk',
                'A warm coffee scent with apple and nutmeg up top and vanilla and musk underneath.'),
 'red-tobacco': ('Saffron, Cinnamon, Nutmeg, Incense, Green Apple', 'Patchouli, Jasmine', 'Tobacco, Amber, Vanilla, Vetiver, White Musk',
                'Warm saffron and cinnamon, a patchouli and jasmine heart, and a smoky tobacco, amber and vanilla base.'),
}
P = json.load(open(path, encoding='utf-8'))
for p in P:
    if p['id'] in N:
        top, heart, base, story = N[p['id']]
        p.update(top=S(top), heart=S(heart), base=S(base))
        if story: p['story'] = story
    p['tagline'] = ' · '.join(p[k][0] for k in ('top', 'heart', 'base') if p[k])
json.dump(P, open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
print(len(N), 'updated')
