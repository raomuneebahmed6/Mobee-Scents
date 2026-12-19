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
import Sprayer from '../Sprayer.jsx'
import Reviews from '../Reviews.jsx'
import NoteRows from '../NoteRows.jsx'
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
  const sections = [...productFaq(p).map(([q, a]) => [q, <p>{a}</p>]), ['Delivery and returns', <p>{S.product.delivery}</p>]]
  const shots = [[`/img/photo/${p.id}.webp?v=3`, `${p.name} impression perfume, Mobee Scents 50 ml bottle`], [`/img/gallery/box-${p.id}.webp`, `${p.name} with its box`], [`/img/cards/${p.id}.webp`, `${p.name} fragrance notes`], [`/img/${p.id}.webp`, `${p.name} 50 ml bottle on white`]]
  const views = [...SIZES.map(([sz]) => sz), ...shots.map(([src]) => src)]
  const show = v => typeof v === 'number' ? (setSize(v), setShot(null)) : setShot(v)
  const step = d => show(views[(views.indexOf(shot ?? size) + d + views.length) % views.length])
  const kind = size <= 10 ? `${size} ml tester` : `${size} ml bottle`
  return (<div style={{ '--c': p.color }}>
    <section className="wrap pdp">
      <div className="stage">
        <div className="pimg">{shot ? <img className="shot" key={shot} src={shot} alt={shots.find(([s]) => s === shot)?.[1]}/> : <Sprayer p={p} size={size} key={p.id + size}/>}
          
          <button className="sw l" onClick={() => step(-1)} aria-label="Previous size">‹</button><button className="sw r" onClick={() => step(1)} aria-label="Next size">›</button></div>
        <div className="thumbs">{SIZES.map(([sz]) => <button key={sz} className={'tint' + (!shot && sz === size ? ' on' : '')} onClick={() => show(sz)} aria-label={`Show ${sz} ml`}><img src={p.img.replace('.webp', sz === 50 ? '-cut.webp' : `-${sz}ml-cut.webp`)} alt="" width="800" height="1000"/></button>)}
          {shots.map(([src, label]) => <button key={src} className={shot === src ? 'on' : ''} onClick={() => show(src)} aria-label={'Show ' + label}><img src={src} alt="" width="800" height="1000" loading="lazy"/></button>)}</div>
      </div>
      <div className="pinfo"><nav className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</nav>
        <h1>{p.name}</h1><p className="kind">{tierOf(p).name} · {p.family} Eau de Parfum for {p.gender === 'Unisex' ? 'men and women' : p.gender.toLowerCase()}</p>
        {p.story && <p className="story">{p.story}</p>}{p.reviews && <Stars r={p.rating} n={p.reviews}/>}
        <div className="bigprice"><Price list={list} cls="big" key={size}/><span>{kind}{sale.active ? ', ' + sale.label : ''}</span></div>
        <div className="sizes2">{SIZES.map(([sz]) => <button key={sz} className={sz === size ? 'on' : ''} aria-pressed={sz === size} onClick={() => show(sz)}><b>{sz} ml</b><span>{inr(px(listPrice(p, sz)))}</span></button>)}</div>
        <div className="buy" ref={buy}><button className="btn" onClick={() => add(p, size, list)}>Add to cart<small>Pay in advance</small></button>
          <a className="btn wa-btn" href={waLink(`Hi Mobee Scents, I want to order ${p.name} (${size} ml), ${inr(px(list))}. I will pay in advance.`)} target="_blank" rel="noreferrer">Order on WhatsApp<small>Ask anything first</small></a></div>
        <ul className="assure">{S.product.assure.map(a => /perfume oil/.test(a) ? `${size === 30 ? 30 : 50} ml holds ${tierOf(p)[size === 30 ? 30 : 50][0]} ml perfume oil` : a).map(a => <li key={a}>{a}</li>)}</ul>
        {notes.length > 0 && <div className="smells"><h2>How it smells</h2><NoteRows p={p}/></div>}
        {p.longevity && <div className="perf"><Bar l="Longevity" v={p.longevity}/><Bar l="Projection" v={p.sillage}/></div>}
        <p className="disc">{S.general.disclaimer}</p></div></section>
    <section className="wrap pfacts"><h2>About {p.name}</h2><div>{sections.map(([t, c]) => <article key={t}><h3>{t}</h3>{c}</article>)}</div></section>
    <Trust p={p}/>
    <Reviews p={p}/>
    <section className="wrap"><div className="head"><h2>You may also like</h2></div><div className="grid">{all.filter(x => x.id !== p.id && x.family === p.family).concat(all.filter(x => x.family !== p.family && x.gender === p.gender)).slice(0, 4).map((x, i) => <Card key={x.id} p={x} i={i + 4}/>)}</div></section>
    <div className={'buybar' + (bar ? ' on' : '')} aria-hidden={!bar}><div><b>{p.name}</b><small>{kind}, {inr(px(list))}</small></div><button className="btn" tabIndex={bar ? 0 : -1} onClick={() => add(p, size, list)}>Add to cart</button></div>
  </div>)
}
