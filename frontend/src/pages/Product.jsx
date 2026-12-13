import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProducts, inr, waLink, SIZES, listPrice } from '../api.js'
import { Card, Stars, Price } from '../components.jsx'
import { DISCLAIMER } from '../App.jsx'
import { useCart } from '../cart.jsx'
import { useSEO, useReveal } from '../seo.js'
const Bar = ({ l, v }) => <div className="meter"><span>{l}</span><i><u style={{ width: v * 10 + '%' }}/></i><b>{v}/10</b></div>
export default function Product() {
  const { id } = useParams(), nav = useNavigate(), { add, px, sale } = useCart(), [all, setAll] = useState([]), [size, setSize] = useState(30), [open, setOpen] = useState(0)
  useEffect(() => { getProducts().then(setAll) }, [])
  const p = all.find(x => x.id === id), list = p ? listPrice(p, size) : 0
  useReveal(id + all.length)
  useSEO(p ? `${p.name} Impression Perfume — ${inr(px(p.price30))} | Mobee Scents` : 'Mobee Scents', p ? `${p.name}: ${p.tagline}. ${p.family} EDP perfume. ${p.top.length ? 'Top notes ' + p.top.join(', ') + '. ' : ''}${inr(px(p.price30))} for 30 ml, ${inr(px(p.price))} for 50 ml, testers from ${inr(px(p.t5))}. Cash on delivery in Pakistan.` : '',
    p && { '@context': 'https://schema.org', '@type': 'Product', name: p.name + ' Impression Eau de Parfum', image: p.img, description: p.story, brand: { '@type': 'Brand', name: 'Mobee Scents' },
      ...(p.reviews && { aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviews } }),
      offers: SIZES.map(([s]) => ({ '@type': 'Offer', name: s + ' ml', priceCurrency: 'PKR', price: px(listPrice(p, s)), availability: 'https://schema.org/InStock' })) })
  if (!all.length) return <p className="wrap">Loading…</p>; if (!p) return <p className="wrap">Perfume not found. <Link to="/shop">Back to shop</Link></p>
  const sections0 = [['The story', <p>{p.story}</p>], ['Scent notes', <div className="notes">{[['Top', p.top], ['Heart', p.heart], ['Base', p.base]].filter(([, v]) => v.length).map(([k, v]) => <div key={k}><b>{k}</b><span>{v.join(', ')}</span></div>)}</div>], ['Best worn', <p>{p.wear}</p>], ['Delivery & returns', <p>Dispatched in 24–48 hours. 1–3 business days to Lahore, Karachi, Islamabad and Rawalpindi, 3–5 days elsewhere. Cash on delivery. Unopened bottles can be returned within 7 days.</p>]]
  const sections = sections0.filter(([t]) => t !== 'Scent notes' || p.top.length + p.heart.length + p.base.length)
  return (<><section className="wrap pdp">
    <div className="pimg"><img src={(size === 5 && p.img5) || (size === 10 && p.img10) || p.img} alt={`${p.name} ${size <= 10 ? size + ' ml tester' : 'perfume bottle'}`}/></div>
    <div className="pinfo"><nav className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</nav>
      <p className="mono">{p.family} · {p.gender}</p><h1>{p.name}</h1><p className="tg">{p.tagline}</p>{p.reviews && <Stars r={p.rating} n={p.reviews}/>}
      <div className="bigprice"><Price list={list} cls="big" key={size}/><span>{size <= 10 ? size + ' ml tester' : size + ' ml bottle'}{sale.active ? ' · ' + sale.label : ''}</span></div>
      <div className="sizes2">{SIZES.map(([sz, , lab]) => <button key={sz} className={sz === size ? 'on' : ''} onClick={() => setSize(sz)}><b>{lab}</b><span>{inr(px(listPrice(p, sz)))}</span></button>)}</div>
      <div className="buy"><button className="btn" onClick={() => add(p, size, list)}>Add to bag</button><button className="btn alt" onClick={() => { add(p, size, list); nav('/cart') }}>Buy now</button></div>
      <a className="wal" href={waLink(`Hi Mobee Scents, I want to order ${p.name} (${size} ml).`)} target="_blank" rel="noreferrer">Or order on WhatsApp →</a>
      <p className="disc">{DISCLAIMER}</p>
      {p.longevity && <div className="perf"><Bar l="Longevity" v={p.longevity}/><Bar l="Projection" v={p.sillage}/></div>}
      <div className="acc">{sections.map(([t, c], i) => <div key={t} className={open === i ? 'open' : ''}><button onClick={() => setOpen(open === i ? -1 : i)}><span>{t}</span><i>+</i></button><div className="ans">{c}</div></div>)}</div></div></section>
    <section className="wrap"><div className="head"><h2>You may also like</h2></div><div className="grid">{all.filter(x => x.id !== p.id && (x.family === p.family || x.gender === p.gender)).slice(0, 4).map((x, i) => <Card key={x.id} p={x} i={i}/>)}</div></section></>)
}
