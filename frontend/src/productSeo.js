// One source for product page SEO, used by the React page and by scripts/prerender.mjs
import { tierOf } from './tiers.js'
export const SITE = 'https://mobeescents.com'
const rs = n => 'Rs. ' + n.toLocaleString('en-IN')
const who = p => p.gender === 'Unisex' ? 'men and women' : p.gender.toLowerCase()

export function productFaq(p) {
  const notes = [p.top.length && `top notes of ${p.top.join(', ')}`, p.heart.length && `a heart of ${p.heart.join(', ')}`, p.base.length && `a base of ${p.base.join(', ')}`].filter(Boolean)
  return [
    [`What does ${p.name} smell like?`, `${p.story || p.tagline}${notes.length ? ` It has ${notes.join(', ')}.` : ''}`],
    ['When should I wear it?', p.wear],
    [`What is the price of ${p.name} in Pakistan?`, `${rs(p.price)} for 50 ml and ${rs(p.price30)} for 30 ml. Testers are ${rs(p.t10)} for 10 ml and ${rs(p.t5)} for 5 ml. Orders are paid in advance, and a 50 ml bottle holds ${tierOf(p)[50][0]} ml of perfume oil.`],
    ['Is this the original brand perfume?', 'No. It is a Mobee Scents impression: our own fragrance inspired by the style of a popular scent. We are not affiliated with the original brand.'],
  ]
}

export function productSEO(p) {
  const url = `${SITE}/product/${p.id}`, img = `${SITE}/img/${p.id}.webp`
  // the longest form that still fits in a search result
  const title = [`${p.name} Impression Perfume in Pakistan | Mobee Scents`, `${p.name} Impression Perfume in Pakistan | Mobee`].find(t => t.length <= 60) || `${p.name} Impression Perfume | Mobee`
  const short = n => `${p.name} impression perfume for ${who(p)}. ${n && p.top.length ? `Notes of ${p.top.slice(0, n).join(', ')}. ` : ''}30 ml ${rs(p.price30)}, testers from ${rs(p.t5)}. Delivery all over Pakistan.`
  const desc = [3, 2, 1].map(short).find(d => d.length <= 160) || short(0)
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Product', name: `${p.name} Impression Eau de Parfum`, sku: p.id, category: `${p.family} perfume`, image: [img, `${SITE}/img/${p.id}-30ml.webp`], description: p.story || desc, brand: { '@type': 'Brand', name: 'Mobee Scents' },
      offers: [[5, p.t5], [10, p.t10], [30, p.price30], [50, p.price]].map(([ml, price]) => ({ '@type': 'Offer', name: `${ml} ml`, sku: `${p.id}-${ml}`, url, priceCurrency: 'PKR', price, availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition' })) },
    { '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['Shop', SITE + '/shop'], [p.name, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'FAQPage', mainEntity: productFaq(p).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] }
  return { title, desc, ld, url, img }
}

export const postLd = p => ({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'BlogPosting', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.updated,
    image: `${SITE}/img/blog/${p.thumb}.webp?v=2`, articleSection: p.cat, inLanguage: 'en-PK', mainEntityOfPage: `${SITE}/blog/${p.slug}`, author: { '@type': 'Organization', name: 'Mobee Scents', url: SITE + '/about' }, publisher: { '@type': 'Organization', name: 'Mobee Scents' } },
  { '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Blog', '/blog'], [p.title, '/blog/' + p.slug]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) },
  { '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] })

export const homeLd = faq => ({ '@context': 'https://schema.org', '@graph': [
  { '@type': 'Organization', name: 'Mobee Scents', foundingDate: '2026-04', url: SITE + '/', sameAs: ['https://www.instagram.com/mobeescents/', 'https://www.facebook.com/profile.php?id=61593584866396'], logo: SITE + '/img/logo-black.png', telephone: '+923006622266', email: 'mobeescents@gmail.com', address: { '@type': 'PostalAddress', streetAddress: 'Gulberg III', addressLocality: 'Lahore', addressCountry: 'PK' } },
  { '@type': 'WebSite', name: 'Mobee Scents', url: SITE + '/' },
  { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] })
export const aboutLd = seo => ({ '@context': 'https://schema.org', '@type': 'AboutPage', name: seo.title, description: seo.desc, url: SITE + '/about',
  mainEntity: { '@type': 'Organization', name: 'Mobee Scents', url: SITE + '/', foundingDate: '2026-04', foundingLocation: 'Lahore, Pakistan' } })
