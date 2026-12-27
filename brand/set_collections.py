# The owner's collections and prices (December 2026). Premium is now the top range. Run from repo root.
# 30 ml follows the 50 ml price. Perfumes he did not list keep the price they had.
import json
PRICE30 = {3500: 2000, 3000: 1500, 2500: 1200}
GROUPS = {
    ('premium', 3500): 'amber tuscan-leather black-ice cartier-pasha fawakeh jadore khamrah-qahwa ombre-leather one-million oud-maracuja romantic-coffee thomas-kosmala-4 '
                       'oud-ispahan white-oud oud-intense royal-oud oud-wood reef-33',
    ('premium', 3000): 'good-girl gucci-flora miss-dior',
    ('luxury', 3000): 'althair creed-aventus fan-di-fendi marj acqua-profondo afnan-9pm arabian-tonka black-opium black-oud clive-christian-1872 coco-chanel david-beckham '
                      'ganymede gucci-bloom gucci-rush lv-imagination office-for-men silk-musk pacific-chill red-tobacco ysl-libre',
    ('classic', 2500): 'bleu-de-chanel dior-sauvage dior-poison dunhill-desire ghilaf-e-kaaba hawas-ice janan-gold janan-sports kouros santal-33 terre-d-hermes rasasi-romance royal-musk',
}
path = 'backend/data/products.json'
rows = json.load(open(path, encoding='utf-8'))
want = {i: k for k, ids in GROUPS.items() for i in ids.split()}
assert set(want) == {p['id'] for p in rows}, set(want) ^ {p['id'] for p in rows}
for p in rows:
    tier, price = want[p['id']]
    p.update(tier=tier, price=price, price30=PRICE30[price])
    if p['id'] == 'reef-33': p['name'] = 'Reef 33 Black'
json.dump(rows, open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
for t in ('premium', 'luxury', 'classic'): print(t, sum(p['tier'] == t for p in rows))
