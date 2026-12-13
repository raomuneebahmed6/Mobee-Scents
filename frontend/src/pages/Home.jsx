import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, inr, waLink } from '../api.js'
import { Card } from '../components.jsx'
import { COLLECTIONS } from '../collections.js'
import { useSEO, useReveal, FAQ } from '../seo.js'
const FAMS = [['Fresh', 'Citrus, mint and clean air. Easy for hot days and the office.'], ['Woody', 'Leather, vetiver and cedar. Deep, calm and confident.'], ['Oriental', 'Amber, spice and sweetness. Made for evenings.'], ['Musk', 'Soft, skin-close and quietly addictive.']]
export default function Home() {
  const [ps, setPs] = useState([]); useEffect(() => { getProducts().then(setPs) }, [])
  useReveal(ps.length)
  useSEO('Impressions by Mobee Scents — Affordable Designer-Inspired Perfumes in Pakistan',
    'Impression perfumes inspired by designer and niche scents. Fresh, woody, oriental and musk fragrances in 5 ml, 10 ml, 30 ml and 50 ml, shipped from Lahore with cash on delivery nationwide.',
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) })
  const hero = ps.find(p => p.id === 'tuscan-leather') || ps[0]
  const avg = useMemo(() => { const r = ps.filter(p => p.rating); return r.length ? (r.reduce((a, p) => a + p.rating, 0) / r.length).toFixed(1) : '4.7' }, [ps])
  const [open, setOpen] = useState(0)
  const low30 = ps.length ? Math.min(...ps.map(p => p.price30)) : 2000, low50 = ps.length ? Math.min(...ps.map(p => p.price)) : 3500
  return (<>
    <section className="hero"><div className="hl">
      <p className="mono">Impressions by Mobee Scents · Lahore</p>
      <h1>Smell like you <mark>mean&nbsp;it.</mark></h1>
      <p className="lead">Designer-inspired impressions in long-lasting Eau de Parfum. Pick a family, start with a tester or 30 ml, pay cash when it arrives.</p>
      <div className="cta"><Link className="btn" to="/shop">Shop perfumes</Link><Link className="btn alt" to="/shop?f=Woody">Best woody scents</Link></div></div>
      {hero && <Link to={'/product/' + hero.id} className="hv"><img src={hero.img} alt={`${hero.name} perfume`} fetchpriority="high"/>
        <div className="tag"><small>{hero.name}</small><b>{inr(hero.price30)}</b><span>30 ml · {inr(hero.price)} for 50 ml</span></div></Link>}</section>
    <section className="stats">{[[ps.length || 8, 'Signature fragrances'], [avg + '★', 'Average customer rating'], ['1–3 days', 'Lahore, Karachi, Islamabad'], ['COD', 'Cash on delivery nationwide']].map(([a, b]) => <div key={b} className="rv"><b>{a}</b><span>{b}</span></div>)}</section>
    <section className="wrap"><div className="head rv"><h2>Best-selling<br/>perfumes</h2><Link to="/shop" className="more">See all →</Link></div>
      <div className="grid">{ps.slice(0, 4).map((p, i) => <Card key={p.id} p={p} i={i}/>)}</div></section>
    <section className="wrap needs"><p className="mono rv">Shop by need</p><div className="needg">{COLLECTIONS.map((c, i) => <Link key={c.slug} to={'/collection/' + c.slug} className="rv" style={{ '--d': i * 50 + 'ms' }}>{c.name}<i>→</i></Link>)}<Link to="/testers" className="rv">Testers &amp; boxes<i>→</i></Link></div></section>
    <section className="fam"><div className="wrap"><p className="mono rv">Shop by scent family</p>
      {FAMS.map(([f, d], i) => { const p = ps.find(x => x.family === f); return (
        <Link key={f} to={'/shop?f=' + f} className="frow rv" style={{ '--d': i * 70 + 'ms' }}><span className="mono">0{i + 1}</span><h3>{f}</h3>{p && <img src={p.img} alt="" aria-hidden/>}<p>{d}</p><i>→</i></Link>) })}</div></section>
    <section className="wrap why"><div className="head rv"><h2>Why people<br/>pick Mobee</h2></div>
      <div className="whyg">{[['Strong EDP concentration', 'Made for daily wear that lasts. Every product page shows longevity and projection so you know what to expect.'], ['Fast delivery from Lahore', 'Dispatched in 24–48 hours. Major cities get it in 1–3 business days, the rest of Pakistan in 3–5.'], ['Try before you commit', 'Start with a 30 ml bottle, then move up to 50 ml when you find your signature.'], ['Easy returns', 'Unopened bottles can be returned within 7 days. Damaged or wrong item? Tell us within 48 hours and we fix it.']].map(([t, d], i) =>
        <div key={t} className="rv" style={{ '--d': i * 80 + 'ms' }}><span className="mono">0{i + 1}</span><h3>{t}</h3><p>{d}</p></div>)}</div></section>
    <section className="sizes"><div className="wrap"><div className="sz rv"><small className="mono">Try it</small><h3>30 ml</h3><b>from {inr(low30)}</b><p>The easy first step. Pocket friendly, ideal for travel, gifting and testing a new scent.</p></div>
      <div className="sz dk rv" style={{ '--d': '120ms' }}><small className="mono">Keep it</small><h3>50 ml</h3><b>from {inr(low50)}</b><p>The full bottle for your daily signature. Best value per millilitre.</p></div></div></section>
    <section className="wrap guide"><div className="head rv"><h2>How to choose<br/>your perfume</h2></div>
      <div className="gcols">{[['By season', 'Fresh and citrus scents feel best in Pakistani summers. Woody, oriental and amber fragrances come alive in cooler months and evenings.'], ['By occasion', 'Pick a clean fresh or musk perfume for the office and daily wear. Save richer leather, oud and amber scents for dinners, weddings and nights out.'], ['By notes', 'Look at the top, heart and base notes on each product page. If you like vanilla and amber, try oriental. If you like leather and smoke, go woody.']].map(([t, d], i) =>
        <article key={t} className="rv" style={{ '--d': i * 80 + 'ms' }}><h3>{t}</h3><p>{d}</p></article>)}</div></section>
    <section className="wrap faq"><div className="head rv"><h2>Questions,<br/>answered</h2></div>
      <div className="fq">{FAQ.map(([q, a], i) => <div key={q} className={'rv' + (open === i ? ' open' : '')}><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}><span>{q}</span><i>+</i></button><div className="ans"><p>{a}</p></div></div>)}</div></section>
    <section className="cta2"><div className="wrap rv"><h2>Not sure what to pick?</h2><p>Tell us what you like and we will suggest a perfume on WhatsApp.</p>
      <a className="btn dark" href={waLink('Hi Mobee Scents, please help me choose a perfume.')} target="_blank" rel="noreferrer">Chat on WhatsApp</a></div></section>
  </>)
}
