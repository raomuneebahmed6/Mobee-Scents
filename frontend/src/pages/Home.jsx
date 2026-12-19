import { S } from '../site.js'
import Trust from '../Trust.jsx'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, inr, waLink } from '../api.js'
import { Card, Stars } from '../components.jsx'
import Showcase from '../Showcase.jsx'
import Icon from '../Icon.jsx'
import Banner from '../Banner.jsx'
import { PostCards } from './Blog.jsx'
import { SHOWN } from '../collections.js'
import { useSEO, useReveal, FAQ } from '../seo.js'
import { ABOUT, MAKING, STEPS, REVIEWS, SAMPLE_REVIEWS } from '../content.js'
import { useCart } from '../cart.jsx'
import HeroSlider from '../HeroSlider.jsx'
import Moods from '../Moods.jsx'
import { homeLd } from '../productSeo.js'

const TABS = [['Men', 'For him'], ['Women', 'For her'], ['Unisex', 'Unisex']]

// The three picks sit side by side, so their descriptions are written to the same length.
const PICK_TEXT = {
  'creed-aventus': 'Smoky pineapple and blackcurrant on top, a fresh birch heart, then oakmoss, vanilla and ambergris.',
  'tuscan-leather': 'Saffron, raspberry and thyme on top, a jasmine and olibanum heart, then leather, suede and amber.',
  'gucci-rush': 'Gardenia and freesia on top, a jasmine and Turkish rose heart, then vanilla, patchouli and vetiver.',
}

export default function Home() {
  const [ps, setPs] = useState([]); useEffect(() => { getProducts().then(setPs) }, [])
  const [hc, setHc] = useState('#f5bcc4'), [tab, setTab] = useState('Men'), [open, setOpen] = useState(0), { add, px } = useCart()
  const [live, setLive] = useState([]); useEffect(() => { fetch('/api/review.php').then(r => r.json()).then(d => Array.isArray(d) && setLive(d)).catch(() => {}) }, [])
  useReveal(ps.length)
  const h = S.home
  useSEO(h.seoTitle, h.seoDesc, homeLd(FAQ))
  const samples = !REVIEWS.length && !live.length && window.location.hostname === 'localhost', reviews = samples && !live.length ? SAMPLE_REVIEWS : [...live, ...REVIEWS]
  const picks = h.picks.map(([id, why]) => [ps.find(p => p.id === id), why]).filter(([p]) => p)
  return (<>
    <HeroSlider/>
    <section className="wrap about">
      <div><h2>{ABOUT.title}</h2>{ABOUT.text.map(t => <p key={t}>{t}</p>)}<Link className="more" to="/shop">See what we make</Link></div>
      <img className="aimg" src="/img/banners/about.webp?v=3" alt="Mobee Scents impression perfumes, Creed Aventus, Gucci Flora and Dior Sauvage, in natural light" width="1200" height="900" loading="lazy"/></section>

    <section className="hero" style={{ '--hc': hc }}>
      <h1>{h.heroTitle} <em>{h.heroAccent}</em></h1>
      <p className="lead">{h.heroText}</p>
    <Showcase products={ps} onColor={setHc}/></section>

    <section className="wrap fpromo"><Link className="cpromo" to="/finder"><span><b>{h.finderTitle}</b><em>{h.finderText}</em></span><i>Find your scent</i></Link></section>

    <section className="wrap" id="products"><div className="head"><h2>{h.productsTitle}</h2>
      <div className="pills">{TABS.map(([g, l]) => <button key={g} className={tab === g ? 'on' : ''} onClick={() => setTab(g)}>{l}</button>)}</div></div>
      <div className="grid">{ps.filter(p => p.gender === tab).slice(0, 8).map((p, i) => <Card key={p.id} p={p} i={i + 4}/>)}</div>
      <p className="center"><Link className="btn alt" to="/shop">See all {ps.length} perfumes</Link></p>
      <div className="duo"><Banner as="h3" name="men" title="For him" to="/collection/perfumes-for-men" cta="Shop men"/><Banner as="h3" name="women" title="For her" to="/collection/perfumes-for-women" cta="Shop women"/></div>
      <div className="chips">{SHOWN.map(c => <Link key={c.slug} to={'/collection/' + c.slug}>{c.name}</Link>)}</div></section>

    <Moods products={ps}/>

    <section className="wrap"><Link className="cpromo" to="/custom"><span><b>{h.customTitle}</b><em>{h.customText}</em></span><i>Start mixing</i></Link></section>

    <section className="band"><div className="wrap"><div className="head"><h2>{h.picksTitle}</h2></div>
      <div className="picks">{picks.map(([p, why]) => <article key={p.id} style={{ '--c': p.color }}>
        <Link to={'/product/' + p.id} className="pimg2"><img src={`/img/card/${p.id}.webp?v=2`} alt={`${p.name} impression perfume`} loading="lazy"/></Link>
        <h3>{p.name}</h3><p className="why1">{why}</p><p className="pdesc">{PICK_TEXT[p.id] || p.story}</p>
        <button className="btn" onClick={() => add(p, 50, p.price)}>Add 50 ml, {inr(px(p.price))}</button></article>)}</div></div></section>

    <Trust/>

    <section className="wrap"><div className="head"><h2>{h.makingTitle}</h2></div>
      <ol className="flow four">{MAKING.map(([t, d], i) => <li key={t}><span className="ico"><Icon name={['notes', 'blend', 'fill', 'check'][i]}/></span><h3>{t}</h3><p>{d}</p></li>)}</ol></section>

    <section className="band"><div className="wrap"><div className="head"><h2>{h.stepsTitle}</h2></div>
      <ol className="flow four">{STEPS.map(([t, d], i) => <li key={t}><span className="ico"><Icon name={['pick', 'order', 'cod', 'check'][i]}/></span><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>

    <section className="wrap reviews"><div className="head"><h2>{h.reviewsTitle}</h2></div>
      <div className="rev2"><div className="norev"><p>{h.reviewsAsk}</p>
          <a className="btn alt" href={waLink('Hi Mobee Scents, here is my review:')} target="_blank" rel="noreferrer">Send your review on WhatsApp</a></div>
        {reviews.length ? <div className="revs">{reviews.slice(0, 4).map((r, i) => <blockquote key={i}>{samples && <span className="sample">Sample, not a real review</span>}{r.rating && <Stars r={r.rating} n={1}/>}<p>{r.text}</p><footer>{r.name}{r.city && ', ' + r.city} · {r.perfume || ps.find(p => p.id === r.product)?.name}</footer></blockquote>)}</div>
          : <div className="revwait"><Stars r={0} n={1}/><h3>No reviews yet</h3><p>Real words from our customers will appear here. Be the first one.</p></div>}</div></section>

    <section className="wrap"><Banner as="h2" name="home" title={h.bannerTitle} text={h.bannerText} href={waLink('Hi Mobee Scents, please help me choose a perfume.')} cta="Chat on WhatsApp"/></section>

    <section className="wrap"><div className="head"><h2>{h.blogTitle}</h2><Link className="more" to="/blog">All articles</Link></div><PostCards/></section>

    <section className="wrap faq"><div className="head"><h2>{h.faqTitle}</h2></div>
      <div className="fq">{FAQ.map(([q, a], i) => <div key={q} className={open === i ? 'open' : ''}><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}><span>{q}</span><i aria-hidden="true">+</i></button><div className="ans"><p>{a}</p></div></div>)}</div></section>
  </>)
}
