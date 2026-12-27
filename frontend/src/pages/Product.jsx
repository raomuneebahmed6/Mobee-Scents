import Trust from '../Trust.jsx'
import { tierOf } from '../tiers.js'
import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProducts, inr, waLink, SIZES, listPrice, imgFor } from '../api.js'
import { Card, Stars, Price } from '../components.jsx'
import { S } from '../site.js'
import { track } from '../tags.js'
import { useCart } from '../cart.jsx'
import { useSEO } from '../seo.js'
import { productSEO, productFaq } from '../productSeo.js'
import Reviews from '../Reviews.jsx'
import Sprayer, { TesterSprayer } from '../Sprayer.jsx'
import NoteRows from '../NoteRows.jsx'
// line icons for the promises under the buy buttons and the questions
const PATH = {
  drop: 'M12 3c4 5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 2-6 6-11z',
  truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.500S9 2 12 7c3-5 5-4 5-2.500S15 7 12 7z',
  back: 'M9 7 4 12l5 5M4 12h11a5 5 0 0 0 0-10h-1',
  nose: 'M9 3c0 6-4 9-4 12a3 3 0 0 0 4 2.800c1 2 5 2 6 0A3 3 0 0 0 19 15c0-3-4-6-4-12',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  tag: 'M3 12V3h9l9 9-9 9zM7.500 7.500h.01',
  shield: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4',
}
const Icon = ({ n }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATH[n]}/></svg>
const promiseIcon = t => /oil/i.test(t) ? 'drop' : /dispatch/i.test(t) ? 'truck' : /ship/i.test(t) ? 'gift' : /return/i.test(t) ? 'back' : 'shield'
const faqIcon = q => /smell/i.test(q) ? 'nose' : /wear/i.test(q) ? 'sun' : /price/i.test(q) ? 'tag' : /original/i.test(q) ? 'shield' : 'truck'
// the photograph shown for each size
const sizePhoto = (p, size) => size === 50 ? `/img/photo/${p.id}.webp?v=4` : size === 30 ? `/img/gallery/box-${p.id}.webp?v=2` : `/img/scene/${p.id}-${size}ml.webp?v=2`
const Bar = ({ l, v }) => <div className="meter"><span>{l}</span><i><u style={{ width: v * 10 + '%' }}/></i><b>{v}/10</b></div>
export default function Product() {
  const { id } = useParams(), { add, px, sale } = useCart(), [all, setAll] = useState([]), [size, setSize] = useState(50), [bar, setBar] = useState(false), [shot, setShot] = useState(null), buy = useRef(null)
  useEffect(() => { getProducts().then(setAll) }, [])
  useEffect(() => { const s = +new URLSearchParams(window.location.search).get('size'); setSize(SIZES.some(([z]) => z === s) ? s : 50); setShot(null) }, [id])
  const p = all.find(x => x.id === id), list = p ? listPrice(p, size) : 0
  // bring up the bottom buy bar once the main buttons have scrolled out of view
  useEffect(() => {
    const on = () => setBar(!!buy.current && buy.current.getBoundingClientRect().bottom < 0)
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on)
  }, [p?.id])
  useEffect(() => { if (p) track('view', { value: p.price, name: p.name }) }, [p?.id])
  const seo = p && productSEO(p)
  useSEO(seo ? seo.title : 'Mobee Scents', seo ? seo.desc : '', seo && seo.ld, p && `/product/${p.id}`, p && `/img/${p.id}.webp`)
  if (!all.length) return <p className="wrap">Loading…</p>; if (!p) return <p className="wrap">Perfume not found. <Link to="/shop">Back to shop</Link></p>
  const notes = [['Top notes', p.top], ['Heart notes', p.heart], ['Base notes', p.base]].filter(([, v]) => v.length)
  const sections = [...productFaq(p), ['Delivery and returns', S.product.delivery]]
  const shots = [...[['angle', 'box turned'], ['open', 'box opened'], ['flat', 'box laid flat']].map(([a, l]) => [`/img/gallery/box-${p.id}-${a}.webp?v=2`, `${p.name} 30 ml with its ${l}`]), [`/img/cards/${p.id}.webp`, `${p.name} fragrance notes`], [`/img/${p.id}.webp`, `${p.name} 50 ml bottle on white`]]
  const views = [...SIZES.map(([sz]) => sz), ...shots.map(([src]) => src)]
  const show = v => typeof v === 'number' ? (setSize(v), setShot(null)) : setShot(v)
  const step = d => show(views[(views.indexOf(shot ?? size) + d + views.length) % views.length])
  const kind = size <= 10 ? `${size} ml tester` : `${size} ml bottle`
  return (<div className="product" style={{ '--c': p.color }}>
    <section className="wrap pdp">
      <div className="stage">
        <div className="pimg photo"><img className="shot" key={shot || size} src={shot || sizePhoto(p, size)} alt={shot ? shots.find(([x]) => x === shot)?.[1] : `${p.name} impression perfume, Mobee Scents ${size} ml`} fetchPriority="high"/>
          {!shot && size === 50 && <Sprayer p={p} key={p.id}/>}
          {!shot && size < 30 && <TesterSprayer p={p} size={size} key={p.id + size}/>}
          <span className="stag">{tierOf(p).name}</span>
          <button className="sw l" onClick={() => step(-1)} aria-label="Previous picture">‹</button><button className="sw r" onClick={() => step(1)} aria-label="Next picture">›</button></div>
        <div className="thumbs">{SIZES.map(([sz]) => <button key={sz} className={!shot && sz === size ? 'on' : ''} onClick={() => show(sz)} aria-label={`Show ${sz} ml`}><img src={sizePhoto(p, sz)} alt="" width="800" height="1000" loading="lazy"/><span>{sz} ml</span></button>)}
          {shots.map(([src, label]) => <button key={src} className={shot === src ? 'on' : ''} onClick={() => show(src)} aria-label={'Show ' + label}><img src={src} alt="" width="800" height="1000" loading="lazy"/></button>)}</div>
      </div>
      <div className="pinfo"><nav className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</nav>
        <h1>{p.name}</h1><p className="kind">{tierOf(p).name} · {p.family} Eau de Parfum for {p.gender === 'Unisex' ? 'men and women' : p.gender.toLowerCase()}</p>
        {p.story && <p className="story">{p.story}</p>}{p.reviews && <Stars r={p.rating} n={p.reviews}/>}
        <div className="bigprice"><Price list={list} cls="big" key={size}/><span>{kind}{sale.active ? ', ' + sale.label : ''}</span></div>
        <div className="sizes2">{SIZES.map(([sz]) => <button key={sz} className={sz === size ? 'on' : ''} aria-pressed={sz === size} onClick={() => show(sz)}><b>{sz} ml</b><span>{inr(px(listPrice(p, sz)))}</span></button>)}</div>
        <div className="buy" ref={buy}><button className="btn" onClick={() => add(p, size, list)}>Add to cart<small>Pay in advance</small></button>
          <a className="btn wa-btn" href={waLink(`Hi Mobee Scents, I want to order ${p.name} (${size} ml), ${inr(px(list))}. I will pay in advance.`)} target="_blank" rel="noreferrer">Order on WhatsApp<small>Ask anything first</small></a></div>
        <ul className="assure">{S.product.assure.map(a => /perfume oil/.test(a) ? `${size === 30 ? 30 : 50} ml holds ${tierOf(p)[size === 30 ? 30 : 50][0]} ml perfume oil` : a).map(a => <li key={a}><Icon n={promiseIcon(a)}/><span>{a}</span></li>)}</ul>
        <aside className="stronger">
          <h2>Want it stronger?</h2>
          <p className="mix"><b>{tierOf(p)[size === 30 ? 30 : 50][0]} ml</b> perfume oil <i>+</i> <b>{tierOf(p)[size === 30 ? 30 : 50][1]} ml</b> solution<small>is our usual {size === 30 ? 30 : 50} ml bottle</small></p>
          <p>Any perfume, Classic, Luxury or Premium, can be made with more oil for you. Tell us how strong you like it and we will confirm the price first.</p>
          <a className="btn" href={waLink(`Hi Mobee Scents, I want ${p.name} (${size === 30 ? 30 : 50} ml) with more perfume oil. What will it cost?`)} target="_blank" rel="noreferrer">Ask for extra oil on WhatsApp</a>
        </aside>
        {notes.length > 0 && <div className="smells"><h2>How it smells</h2><NoteRows p={p}/></div>}
        {p.longevity && <div className="perf"><Bar l="Longevity" v={p.longevity}/><Bar l="Projection" v={p.sillage}/></div>}
        <p className="disc">{S.general.disclaimer}</p></div></section>
    <section className="pabout"><div className="wrap">
      <figure><img src={`/img/gallery/box-${p.id}-open.webp?v=2`} alt={`${p.name} with its Mobee Scents box`} width="800" height="1000" loading="lazy"/></figure>
      <div>
        <h2>About {p.name}</h2>
        <ul className="facts"><li><small>Family</small><b>{p.family}</b></li><li><small>For</small><b>{p.gender === 'Unisex' ? 'Men and women' : p.gender}</b></li>{p.longevity && <li><small>Longevity</small><b>{p.longevity}/10</b></li>}<li><small>Collection</small><b>{tierOf(p).name.replace('Mobee ', '')}</b></li></ul>
        {sections.map(([t, a], i) => <details key={p.id + t} open={i === 0}><summary><Icon n={faqIcon(t)}/><span>{t}</span></summary><p>{a}</p></details>)}
      </div></div></section>
    <Trust p={p}/>
    <Reviews p={p}/>
    <section className="wrap"><div className="head"><h2>You may also like</h2></div><div className="grid">{all.filter(x => x.id !== p.id && x.family === p.family).concat(all.filter(x => x.family !== p.family && x.gender === p.gender)).slice(0, 4).map((x, i) => <Card key={x.id} p={x} i={i + 4}/>)}</div></section>
    <div className={'buybar' + (bar ? ' on' : '')} aria-hidden={!bar}><div><b>{p.name}</b><small>{kind}, {inr(px(list))}</small></div><button className="btn" tabIndex={bar ? 0 : -1} onClick={() => add(p, size, list)}>Add to cart</button></div>
  </div>)
}
