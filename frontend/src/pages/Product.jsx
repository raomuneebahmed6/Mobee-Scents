import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProducts, inr, waLink, SIZES, listPrice, imgFor } from '../api.js'
import { Card, Stars, Price } from '../components.jsx'
import { DISCLAIMER } from '../App.jsx'
import { useCart } from '../cart.jsx'
import { useSEO } from '../seo.js'
import { productSEO, productFaq } from '../productSeo.js'
import Sprayer from '../Sprayer.jsx'
import Reviews from '../Reviews.jsx'
const Bar = ({ l, v }) => <div className="meter"><span>{l}</span><i><u style={{ width: v * 10 + '%' }}/></i><b>{v}/10</b></div>
export default function Product() {
  const { id } = useParams(), nav = useNavigate(), { add, px, sale } = useCart(), [all, setAll] = useState([]), [size, setSize] = useState(50), [open, setOpen] = useState(0), [bar, setBar] = useState(false), [shot, setShot] = useState(null), buy = useRef(null)
  useEffect(() => { getProducts().then(setAll) }, [])
  useEffect(() => { setSize(50); setOpen(0); setShot(null) }, [id])
  const p = all.find(x => x.id === id), list = p ? listPrice(p, size) : 0
  // bring up the bottom buy bar once the main buttons have scrolled out of view
  useEffect(() => {
    const on = () => setBar(!!buy.current && buy.current.getBoundingClientRect().bottom < 0)
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on)
  }, [p?.id])
  const seo = p && productSEO(p)
  useSEO(seo ? seo.title : 'Mobee Scents', seo ? seo.desc : '', seo && seo.ld, p && `/product/${p.id}`, p && `/img/${p.id}.webp`)
  if (!all.length) return <p className="wrap">Loading…</p>; if (!p) return <p className="wrap">Perfume not found. <Link to="/shop">Back to shop</Link></p>
  const notes = [['Top notes', p.top], ['Heart notes', p.heart], ['Base notes', p.base]].filter(([, v]) => v.length)
  const sections = [...productFaq(p).map(([q, a]) => [q, <p>{a}</p>]), ['Delivery and returns', <p>Dispatched in 24–48 hours. 1–3 business days to Lahore, Karachi, Islamabad and Rawalpindi, 3–5 days elsewhere. Cash on delivery. Unopened bottles can be returned within 7 days.</p>]]
  const models = p.gender === 'Men' ? ['him'] : p.gender === 'Women' ? ['her'] : ['him', 'her']
  const shots = [[`/img/gallery/box-${p.id}.webp`, `${p.name} with its box`], [`/img/cards/${p.id}.webp`, `${p.name} fragrance notes`], [`/img/${p.id}.webp`, `${p.name} 50 ml bottle on white`],
    ...models.map(m => [`/img/gallery/model-${m}.webp`, `Wearing a Mobee Scents perfume (${m === 'him' ? 'man' : 'woman'}, illustration)`])]
  const views = [...SIZES.map(([sz]) => sz), ...shots.map(([src]) => src)]
  const show = v => typeof v === 'number' ? (setSize(v), setShot(null)) : setShot(v)
  const step = d => show(views[(views.indexOf(shot ?? size) + d + views.length) % views.length])
  const kind = size <= 10 ? `${size} ml tester` : `${size} ml bottle`
  return (<div style={{ '--c': p.color }}>
    <section className="wrap pdp">
      <div className="stage">
        <div className="pimg">{shot ? <img className="shot" key={shot} src={shot} alt={shots.find(([s]) => s === shot)?.[1]}/> : size >= 30 ? <Sprayer p={p} size={size} key={p.id + size}/>
          : <img className="shot scene" key={p.id + size} src={`/img/scene/${p.id}-${size}ml.webp`} alt={`${p.name} impression perfume, ${kind}`} width="800" height="1000" fetchPriority="high"/>}
          <button className="sw l" onClick={() => step(-1)} aria-label="Previous size">‹</button><button className="sw r" onClick={() => step(1)} aria-label="Next size">›</button></div>
        <div className="thumbs">{SIZES.map(([sz]) => <button key={sz} className={!shot && sz === size ? 'on' : ''} onClick={() => show(sz)} aria-label={`Show ${sz} ml`}><img src={sz <= 10 ? `/img/scene/${p.id}-${sz}ml.webp` : imgFor(p, sz)} alt="" width="800" height="1000"/></button>)}
          {shots.map(([src, label]) => <button key={src} className={shot === src ? 'on' : ''} onClick={() => show(src)} aria-label={'Show ' + label}><img src={src} alt="" width="800" height="1000" loading="lazy"/></button>)}</div>
      </div>
      <div className="pinfo"><nav className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</nav>
        <h1>{p.name}</h1><p className="kind">{p.family} Eau de Parfum for {p.gender === 'Unisex' ? 'men and women' : p.gender.toLowerCase()}</p>
        {p.story && <p className="story">{p.story}</p>}{p.reviews && <Stars r={p.rating} n={p.reviews}/>}
        <div className="bigprice"><Price list={list} cls="big" key={size}/><span>{kind}{sale.active ? ', ' + sale.label : ''}</span></div>
        <div className="sizes2">{SIZES.map(([sz]) => <button key={sz} className={sz === size ? 'on' : ''} aria-pressed={sz === size} onClick={() => show(sz)}><b>{sz} ml</b><span>{inr(px(listPrice(p, sz)))}</span></button>)}</div>
        <div className="buy" ref={buy}><button className="btn" onClick={() => add(p, size, list)}>Add to bag</button><button className="btn alt" onClick={() => { add(p, size, list); nav('/cart') }}>Buy now</button></div>
        <a className="wal" href={waLink(`Hi Mobee Scents, I want to order ${p.name} (${size} ml).`)} target="_blank" rel="noreferrer">Or order on WhatsApp</a>
        <ul className="assure"><li>Cash on delivery</li><li>Dispatched in 24–48 hours</li><li>Free shipping above Rs. 3,500</li><li>7 day returns, unopened</li></ul>
        {notes.length > 0 && <div className="pyramid"><h2>How it smells</h2>{notes.map(([k, v], i) => <div key={k} className={'tier t' + (3 - notes.length + i)}><b>{k}</b><span>{v.join(', ')}</span></div>)}</div>}
        {p.longevity && <div className="perf"><Bar l="Longevity" v={p.longevity}/><Bar l="Projection" v={p.sillage}/></div>}
        <div className="acc">{sections.map(([t, c], i) => <div key={t} className={open === i ? 'open' : ''}><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}><span>{t}</span><i>+</i></button><div className="ans">{c}</div></div>)}</div>
        <p className="disc">{DISCLAIMER}</p></div></section>
    <Reviews p={p}/>
    <section className="wrap"><div className="head"><h2>You may also like</h2></div><div className="grid">{all.filter(x => x.id !== p.id && x.family === p.family).concat(all.filter(x => x.family !== p.family && x.gender === p.gender)).slice(0, 4).map((x, i) => <Card key={x.id} p={x} i={i + 4}/>)}</div></section>
    <div className={'buybar' + (bar ? ' on' : '')} aria-hidden={!bar}><div><b>{p.name}</b><small>{kind}, {inr(px(list))}</small></div><button className="btn" tabIndex={bar ? 0 : -1} onClick={() => add(p, size, list)}>Add to bag</button></div>
  </div>)
}
