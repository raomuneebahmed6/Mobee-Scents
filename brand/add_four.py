# Adds Marj and Althair (Luxury), Fan di Fendi and Fawakeh (Premium), with the same steps add_new.py uses.
# Run from repo root. The product photos come from brand/ai/photos/<id>.png (see use_photos.py).
import json
s = open('brand/add_new.py', encoding='utf-8').read().replace('\r\n', '\n')
a = s.index('NEW = ['); z = s.index('\n]\n', a) + 3
rows = """NEW = [
 ('marj', 'Marj', 'Woody', 'Unisex', 0, 'gold', '#d9a24a', 'royal-oud', 0, 9, 8,
  'Bergamot, Pink Pepper, Honey', 'Rose, Saffron, Cinnamon', 'Oud, Amber, Musk', 'Bergamot and honey over rose and saffron, drying down to a warm oud, amber and musk.'),
 ('althair', 'Althair', 'Oriental', 'Unisex', 0, 'black', '#e2a95a', 'one-million', 0, 9, 8,
  'Orange Blossom, Bergamot, Cinnamon', 'Bourbon Vanilla, Elemi', 'Praline, Guaiac Wood, Musk', 'A creamy bourbon vanilla with cinnamon and orange blossom over praline and woods.'),
 ('fan-di-fendi', 'Fan di Fendi', 'Musk', 'Women', 0, 'gold', '#eab07a', 'gucci-flora', 0, 8, 7,
  'Pear, Blackcurrant, Mandarin', 'Rose, Jasmine', 'Leather, Patchouli', 'Juicy pear and blackcurrant, a rose and jasmine heart and a soft leather and patchouli base.'),
 ('fawakeh', 'Fawakeh', 'Fresh', 'Unisex', 0, 'gold', '#e8904a', 'hawas-ice', 0, 8, 7,
  'Mango, Citrus', 'Strawberry, Spices', 'Musk', 'A bright fruit blend of mango, citrus and strawberry on a soft musk.'),
]
"""
s = s[:a] + rows + s[z:]
s = s[:s.index('# ---- realistic photos')]
exec(compile(s, 'add_four', 'exec'), {'__name__': 'add_four'})
path = 'backend/data/products.json'
rows = json.load(open(path, encoding='utf-8'))
TIER = {'marj': ('luxury', 3500, 2000), 'althair': ('luxury', 3500, 2000), 'fan-di-fendi': ('premium', 3000, 1500), 'fawakeh': ('premium', 3000, 1500)}
for p in rows:
    if p['id'] in TIER:
        tier, price, price30 = TIER[p['id']]; p.update(tier=tier, price=price, price30=price30)
json.dump(rows, open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
print(len(rows), 'perfumes')
