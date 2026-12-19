import fs from 'fs'
import { COLLECTIONS } from '../src/collections.js'
import { POSTS } from '../src/posts.js'
const D = process.env.SITE || 'https://mobeescents.com'
const P = JSON.parse(fs.readFileSync(new URL('../../backend/data/products.json', import.meta.url)))
const u = ['/', '/shop', '/reserve', '/custom', '/finder', '/about', '/contact', '/testers', '/gifts', ...COLLECTIONS.map(c => '/collection/' + c.slug), ...P.map(p => '/product/' + p.id), '/blog', ...POSTS.map(p => '/blog/' + p.slug)]
fs.writeFileSync(new URL('../public/sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.map(x => `<url><loc>${D}${x}</loc></url>`).join('\n')}\n</urlset>\n`)
console.log('sitemap:', u.length, 'urls')
