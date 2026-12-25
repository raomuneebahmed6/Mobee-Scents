# Adds Amber to the Premium collection, with the same steps add_new.py used. Run from repo root.
# The product photo itself comes from brand/ai/photos/amber.png (see use_photos.py).
import json
s = open('brand/add_new.py', encoding='utf-8').read().replace('\r\n', '\n')
a = s.index('NEW = ['); z = s.index('\n]\n', a) + 3
row = """NEW = [
 ('amber', 'Amber', 'Oriental', 'Unisex', 0, 'gold', '#c8821e', 'red-tobacco', 0, 8, 7,
  'Bergamot, Pink Pepper', 'Amber, Labdanum', 'Vanilla, Benzoin, Musk', 'Warm golden amber and labdanum on vanilla, benzoin and musk: soft, rich and long on the skin.'),
]
"""
s = s[:a] + row + s[z:]
s = s[:s.index('# ---- realistic photos')]
exec(compile(s, 'add_amber', 'exec'), {'__name__': 'add_amber'})
path = 'backend/data/products.json'
rows = json.load(open(path, encoding='utf-8'))
for p in rows:
    if p['id'] == 'amber': p.update(tier='premium', price=3000, price30=1500)
json.dump(rows, open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
print(len(rows), 'perfumes')
