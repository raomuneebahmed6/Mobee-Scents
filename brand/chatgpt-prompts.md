# Mobee Scents — product shoot prompts (ChatGPT image generation)

Files to attach for EACH image (2 files):
1. `bottle-reference/bottle-in-hand.jpeg` (or `bottles-row.jpeg`) — real bottle shape
2. `labels/<product>-label.png` — exact label artwork for that product

AI image tools often misspell label text, so the label is supplied as an image and the prompt says "do not redraw the text".

## Shot A — studio cutout (main product image, hero, cards)
Paste this, replace {LIQUID} and {CAP}:

> Image 1 is my real perfume bottle: a clear glass cylindrical 50 ml bottle with rounded shoulders, thick glass base and a tall {CAP} cap. Keep this exact bottle shape.
> Image 2 is the label artwork. Place it unchanged as a flat rectangular white paper label, centered on the front of the bottle. Copy the label exactly as it is: do not redraw, re-spell or restyle any text or the logo.
> Fill the bottle with {LIQUID} perfume.
> Create a premium e-commerce product photo: front view, bottle centered and fully visible, pure white seamless background, soft realistic contact shadow under the bottle, sharp focus, soft studio lighting, realistic glass reflections. Vertical 4:5. No props, no hands, no extra text.

## Shot B — lifestyle (optional, for banners)
Same as Shot A, but replace the background sentence with:
> Place the bottle on a pale stone surface with soft window shadows and a folded linen cloth behind it, warm cream tones, shallow depth of field. Vertical 4:5.

## Per product
| File | Product | {LIQUID} | {CAP} |
|---|---|---|---|
| tuscan-leather-label.png | Tuscan Leather | warm amber-brown | glossy black |
| red-tobacco-label.png | Red Tobacco | deep red | glossy black |
| janan-sports-label.png | Janan Sports | navy blue | glossy black |
| dior-sauvage-label.png | Dior Sauvage | bright azure blue | glossy black |
| janan-gold-label.png | Janan Gold | golden amber | matte gold-brown |
| dunhill-desire-label.png | Dunhill Desire | rich amber | glossy black |
| creed-aventus-label.png | Creed Aventus | very dark smoky charcoal | glossy black |
| silk-musk-label.png | Silk Musk | pale blush pink | matte champagne |

(Colours are a starting point, match your real liquids.)

## Saving the results
Save as `shot-<product-id>.png` (e.g. `shot-tuscan-leather.png`) in `brand/shots/`. Ask ChatGPT for the white-background version so the site can remove the white with CSS.
