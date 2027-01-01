import { useEffect } from 'react'
const tag = (sel, make, attr, val) => { let e = document.querySelector(sel); if (!e) { e = make(); document.head.appendChild(e) } e[attr] = val }
export function useSEO(title, desc, ld, path, image) {
  useEffect(() => {
    const here = 'https://mobeescents.com' + (path || window.location.pathname)
    tag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', here)
    for (const [prop, val] of [['og:title', title], ['og:description', desc], ['og:url', here], ['og:image', image && 'https://mobeescents.com' + image]])
      if (val) tag(`meta[property="${prop}"]`, () => { const m = document.createElement('meta'); m.setAttribute('property', prop); return m }, 'content', val)
    document.title = title
    let m = document.querySelector('meta[name="description"]'); if (!m) { m = document.createElement('meta'); m.name = 'description'; document.head.appendChild(m) }
    m.content = desc
    let s = document.getElementById('ld-page'); if (s) s.remove()
    if (ld) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld-page'; s.text = JSON.stringify(ld); document.head.appendChild(s) }
  }, [title, desc, JSON.stringify(ld)])
}
export function useReveal(dep) {
  useEffect(() => {
    const els = document.querySelectorAll('.rv:not(.in)')
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .1 })
    els.forEach(e => io.observe(e)); return () => io.disconnect()
  }, [dep])
}
export const FAQ = [
  ['Are these original brand perfumes?', 'No. Mobee Scents makes impressions: fragrances inspired by the style of popular designer and niche perfumes, at an affordable price. We are not affiliated with the original brands.'],
  ['How long does delivery take?', 'Orders are dispatched within 24–48 hours. Lahore takes 2–3 days, Karachi, Islamabad and Rawalpindi 1–3 business days; other cities across Pakistan take 3–5 business days.'],
  ['How do I pay?', 'Orders are paid in advance by Easypaisa or JazzCash, to 0300 6622266 or 0326 7427474. Place your order, send the money and WhatsApp us the screenshot with your order number. We pack and dispatch once it is received.'],
  ['How much perfume oil is in a bottle?', 'It depends on the collection. A 50 ml bottle holds 25 ml of pure perfume oil in Mobee Premium, 20 ml in Mobee Luxury and 15 ml in Mobee Classic; the rest is solution. Any perfume can also be made with more oil: ask us on WhatsApp.'],
  ['Is shipping free?', 'No. In Lahore the delivery fee is Rs. 350. For other cities a flat shipping fee applies.'],
  ['What is the difference between 30 ml and 50 ml?', 'Both bottles hold the same Eau de Parfum. The 30 ml is a low-commitment way to try a new signature or to carry; the 50 ml is the better value for daily wear. 5 ml and 10 ml testers are also available.'],
  ['How long does the fragrance last?', 'Mobee Scents fragrances are high-concentration EDP, made for long wear. Exact performance varies with skin, weather and where you spray; each product page shows longevity and projection ratings.'],
  ['Can I try a perfume before buying the full bottle?', 'Yes. Every fragrance comes as a 5 ml tester for Rs. 350 and a 10 ml tester for Rs. 650, and our tester packs hold six 5 ml or five 10 ml sprays that you choose yourself. Wear it for a few days, then pick your full bottle.'],
  ['What is your return policy?', 'Unopened, unused bottles in original packaging can be returned within 7 days of delivery for a refund or exchange. If your order arrives damaged or incorrect, contact us within 48 hours with photos and we will replace or refund it.'],
]
