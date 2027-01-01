// After `vite build`: write a real HTML file per page with its own title, description, canonical,
// social tags, structured data and readable text, so search engines and WhatsApp previews see them without JavaScript.
import fs from 'fs'
import { COLLECTIONS } from '../src/collections.js'
import { RESERVE } from '../src/reserve.js'
import { CONTACT_SEO, ABOUT_SEO, STORY_TITLE, STORY, ABOUT_PARTS } from '../src/about.js'
import { productSEO, productFaq, homeLd, postLd, aboutLd, SITE } from '../src/productSeo.js'
import { POLICIES } from '../src/policies.js'
import { POSTS, relatedTo } from '../src/posts.js'
import { ABOUT, MAKING, STEPS } from '../src/content.js'
import { FAQ } from '../src/seo.js'
import { S } from '../src/site.js'

const dist = new URL('../dist/', import.meta.url)
const shell = fs.readFileSync(new URL('index.html', dist), 'utf8')
const P = JSON.parse(fs.readFileSync(new URL('../../backend/data/products.json', import.meta.url), 'utf8'))
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const link = p => `<li><a href="/product/${p.id}">${esc(p.name)} impression perfume</a></li>`
const nav = `<nav><a href="/">Home</a> <a href="/shop">Shop</a> <a href="/reserve">Mobee Reserve</a> <a href="/testers">Testers</a> <a href="/gifts">Gift boxes</a> <a href="/finder">Find your scent</a> <a href="/custom">Make your own</a> <a href="/blog">Blog</a> <a href="/about">About us</a> <a href="/contact">Contact us</a> ${COLLECTIONS.map(c => `<a href="/collection/${c.slug}">${esc(c.name)}</a>`).join(' ')}</nav>`

function page(path, { title, desc, ld, img = `${SITE}/img/tuscan-leather.webp`, body }) {
  const url = SITE + (path === 'index' ? '/' : '/' + path)
  const head = `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"/><link rel="canonical" href="${url}"/>
<meta property="og:title" content="${esc(title)}"/><meta property="og:description" content="${esc(desc)}"/><meta property="og:url" content="${url}"/><meta property="og:image" content="${img}"/><meta name="twitter:card" content="summary_large_image"/>${ld ? `\n<script type="application/ld+json" id="ld-page">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}`
  const html = shell
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<meta property="og:(title|description)"[^>]*>/g, '')
    .replace('</head>', () => (path === '404' ? '<meta name="robots" content="noindex"/>' : '') + head + '</head>')
    .replace('<div id="root"></div>', () => `<div id="root"><div class="splash"><img src="/img/logo-black.png" alt="Mobee Scents"/></div><div class="pre">${body}${nav}</div></div>`)
  const file = new URL(path + '.html', dist)
  fs.mkdirSync(new URL('./', file), { recursive: true })
  fs.writeFileSync(file, html)
}

const home = { title: 'Mobee Scents: Impression Perfumes in Pakistan from Rs. 350', desc: 'Long-lasting impression perfumes for men and women, made in Lahore. 5 ml to 50 ml, delivery all over Pakistan.' }
const block = rows => rows.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('')
const postList = `<ul>${POSTS.map(p => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a></li>`).join('')}</ul>`
page('index', { ...home, ld: homeLd(FAQ), body: `<h1>Wear it like your own: impression perfumes in Pakistan</h1><p>${home.desc}</p><h2>${esc(ABOUT.title)}</h2>${ABOUT.text.map(t => `<p>${esc(t)}</p>`).join('')}<h2>Our perfumes</h2><ul>${P.map(link).join('')}</ul><h2>How your perfume is made</h2>${block(MAKING)}<h2>Buy in four steps</h2>${block(STEPS)}<h2>From the blog</h2>${postList}<h2>Questions, answered</h2>${block(FAQ)}` })
page('blog', { title: 'Perfume Guides and Tips | Mobee Scents Blog', desc: 'Simple perfume guides from Mobee Scents: longevity, EDP and EDT, and what to wear for each occasion.', body: `<h1>Perfume guides</h1>${postList}` })
const policyNav = POLICIES.map(p => `<a href="/${p.slug}">${p.name}</a>`).join(' ')
const li = a => `<ul>${a.map(t => `<li>${t}</li>`).join('')}</ul>`
for (const p of POSTS) page('blog/' + p.slug, { title: p.seoTitle, desc: p.desc, img: `${SITE}/img/${p.img}.webp`, ld: postLd(p),
  body: `<h1>${esc(p.title)}</h1><p>By the Mobee Scents team, updated ${p.updated}, in ${p.cat}</p><p>${esc(p.answer)}</p>`
    + (p.table ? `<table>${[p.table.head, ...p.table.rows].map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>` : '')
    + p.sec.map(([h, t, l]) => `<h2>${esc(h)}</h2>${t.map(x => `<p>${esc(x)}</p>`).join('')}${l ? li(l.map(esc)) : ''}`).join('')
    + `<h2>Perfumes to try</h2>${li(p.picks.map(([id, n, why]) => `<a href="/product/${id}">${esc(n)}</a>: ${esc(why)}`))}`
    + `<h2>Common questions</h2>${p.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}<h2>Related articles</h2>${li(relatedTo(p).map(x => `<a href="/blog/${x.slug}">${esc(x.title)}</a>`))}<h2>Follow us</h2><p><a href="https://www.instagram.com/mobeescents/">Instagram</a> <a href="https://www.facebook.com/profile.php?id=61593584866396">Facebook</a></p>` })
for (const p of POLICIES) page(p.slug, { title: p.title, desc: p.desc, ld: p.faq && { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, body: `<h1>${esc(p.name)}</h1><p>${esc(p.intro)}</p>${p.sec.map(([h, t, l]) => `<h2>${esc(h)}</h2>${t.map(x => `<p>${esc(x)}</p>`).join('')}${l ? li(l.map(esc)) : ''}`).join('')}${(p.faq || []).map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}<p>${policyNav} <a href="/shop">Shop all perfumes</a></p>` })
page('404', { title: 'Page not found | Mobee Scents', desc: 'This page does not exist. Browse Mobee Scents perfumes.', body: '<h1>Page not found</h1><p><a href="/shop">See all perfumes</a></p>' })
page('shop', { title: 'Buy Perfumes Online in Pakistan | Mobee Scents', desc: `Shop ${P.length} impression perfumes for men and women. 30 ml and 50 ml Eau de Parfum, testers from Rs. 350, delivery all over Pakistan.`, body: `<h1>All perfumes</h1><ul>${P.map(link).join('')}</ul>` })
page('reserve', { title: 'Mobee Reserve: Our Signature Perfume Collection', desc: 'Six hand-picked Mobee Scents perfumes: our finest impressions for men and women, with their notes. 30 ml and 50 ml Eau de Parfum, delivered across Pakistan.', img: SITE + '/img/reserve/creed-aventus.webp', body: `<h1>Mobee Reserve</h1><ul>${P.filter(p => RESERVE.some(([id]) => id === p.id)).map(link).join('')}</ul>` })
page('about', { title: ABOUT_SEO.title, desc: ABOUT_SEO.desc, ld: aboutLd(ABOUT_SEO), body: `<h1>About Mobee Scents</h1><h2>${esc(STORY_TITLE)}</h2>${STORY.map(t => `<p>${esc(t)}</p>`).join('')}${block(ABOUT_PARTS)}` })
page('contact', { title: CONTACT_SEO.title, desc: CONTACT_SEO.desc, body: '<h1>Contact us</h1><p>WhatsApp or call +92 300 6622266 or +92 333 1322717. Mobee Scents, Gulberg III, Lahore, Pakistan.</p>' })
page('custom', { title: 'Make Your Own Perfume in Pakistan | Mobee Scents', desc: 'Build a custom perfume: choose the bottle size, oil strength, notes and the scent you like, then send it to us on WhatsApp.', body: '<h1>Make your own perfume</h1><p>Choose the bottle size, oil strength and notes, then send your choices to Mobee Scents on WhatsApp. Custom perfumes are made after advance payment.</p>' })
page('finder', { title: 'Perfume Finder Quiz: Find Your Scent | Mobee Scents', desc: 'Answer five quick questions and get three Mobee perfumes that suit you, with testers from Rs. 350.', body: '<h1>Find your scent</h1><p>Answer five questions about who the perfume is for, when you will wear it, what you like to smell and how strong it should be. Mobee Scents suggests three perfumes.</p>' })
page('gifts', { title: 'Perfume Gift Boxes in Pakistan: 30 ml and 10 ml | Mobee Scents', desc: 'Fill a perfume gift box yourself: one 30 ml bottle with one or two 10 ml sprays. Delivery all over Pakistan.', body: '<h1>Gift boxes</h1><p>One 30 ml bottle with one or two 10 ml sprays of your choice.</p>' })
page('testers', { title: 'Perfume Testers and Tester Packs in Pakistan | Mobee Scents', desc: '5 ml and 10 ml perfume testers from Rs. 350 and tester packs you fill yourself. Delivery all over Pakistan.', body: '<h1>Testers and tester packs</h1><p>Try a perfume before you buy the full bottle. Every fragrance comes as a 5 ml or 10 ml tester. Fill a pack with six 5 ml testers for Rs. 2,100 or five 10 ml testers for Rs. 3,250, and choose every perfume yourself.</p>' })
for (const c of COLLECTIONS) page('collection/' + c.slug, { title: `${c.h1} | Mobee Scents`, desc: c.desc, body: `<h1>${esc(c.h1)}</h1><p>${esc(c.intro)}</p><ul>${P.filter(c.test).map(link).join('')}</ul><h2>${esc(c.body[0])}</h2><p>${esc(c.body[1])}</p><h2>Common questions</h2>${block(c.faq)}`,
  ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } })
for (const p of P) { const s = productSEO(p); page('product/' + p.id, { title: s.title, desc: s.desc, ld: s.ld, img: s.img,
  body: `<h1>${esc(p.name)}</h1><img src="/img/${p.id}.webp" alt="${esc(p.name)} impression perfume" width="800" height="1000"/><img src="/img/gallery/box-${p.id}.webp" alt="${esc(p.name)} with its box" width="1000" height="1250"/><img src="/img/cards/${p.id}.webp" alt="${esc(p.name)} fragrance notes" width="1000" height="1250"/><p>${esc(p.story || p.tagline)}</p>${productFaq(p).map(([q, a]) => `<h2>${esc(q)}</h2><p>${esc(a)}</p>`).join('')}` }) }
fs.writeFileSync(new URL('site-defaults.json', dist), JSON.stringify(S))   // the admin panel edits a copy of this
console.log('prerendered', P.length + COLLECTIONS.length + POSTS.length + 7, 'pages')
