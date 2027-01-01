import fs from 'fs'
import { COLLECTIONS } from '../src/collections.js'
import { POSTS } from '../src/posts.js'
const D = process.env.SITE || 'https://mobeescents.com'
const P = JSON.parse(fs.readFileSync(new URL('../../backend/data/products.json', import.meta.url)))
const u = ['/', '/shop', '/reserve', '/custom', '/finder', '/about', '/contact', '/testers', '/gifts', '/perfume-delivery-lahore', '/shipping', '/returns', '/terms', '/privacy', ...COLLECTIONS.map(c => '/collection/' + c.slug), ...P.map(p => '/product/' + p.id), '/blog', ...POSTS.map(p => '/blog/' + p.slug)]
fs.writeFileSync(new URL('../public/sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.map(x => { const p = POSTS.find(p => '/blog/' + p.slug === x); return `<url><loc>${D}${x}</loc>${p ? `<lastmod>${p.updated}</lastmod>` : ''}</url>` }).join('\n')}\n</urlset>\n`)
console.log('sitemap:', u.length, 'urls')
// a plain summary for AI assistants
fs.writeFileSync(new URL('../public/llms.txt', import.meta.url), `# Mobee Scents

> Impression perfumes for men and women, made in Lahore, Pakistan. Impressions are fragrances inspired by the style of well-known perfumes; Mobee Scents is not affiliated with the original brands.

- Sizes: 30 ml and 50 ml Eau de Parfum, 5 ml and 10 ml testers
- Perfume oil in a 50 ml bottle: Mobee Premium 25 ml, Mobee Luxury 20 ml, Mobee Classic 15 ml
- Payment: in advance by Easypaisa or JazzCash
- Delivery: all over Pakistan, dispatched in 24 to 48 hours
- Contact: WhatsApp +92 300 6622266, mobeescents@gmail.com

## Pages
- [All perfumes](${D}/shop)
- [Testers](${D}/testers)
- [Gift boxes](${D}/gifts)
- [About](${D}/about)
- [Contact](${D}/contact)

## Collections
${COLLECTIONS.filter(c => !c.hidden).map(c => `- [${c.h1}](${D}/collection/${c.slug})`).join('\n')}

## Guides
${POSTS.map(p => `- [${p.title}](${D}/blog/${p.slug}): ${p.desc}`).join('\n')}

## Perfumes
${P.map(p => `- [${p.name}](${D}/product/${p.id})`).join('\n')}
`)
