import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProducts, inr, waLink } from '../api.js'
import { Card, Stars } from '../components.jsx'
import { useCart } from '../cart.jsx'
import { useSEO, useReveal } from '../seo.js'
const Bar = ({ l, v }) => <div className="meter"><span>{l}</span><i><u style={{ width: v * 10 + '%' }}/></i><b>{v}/10</b></div>
export default function Product() {
  const { id } = useParams(), nav = useNavigate(), { add } = useCart(), [all, setAll] = useState([]), [size, setSize] = useState(30), [open, setOpen] = useState(0)
  useEffect(() => { getProducts().then(setAll) }, [])
  const p = all.find(x => x.id === id), price = p ? (size === 50 ? p.price : p.price30) : 0
  useReveal(id + all.length)
  useSEO(p ? `${p.name} Perfume 30ml & 50ml — ${inr(p.price30)} | Mobee Scents` : 'Mobee Scents', p ? `${p.name}: ${p.tagline}. ${p.family} EDP perfume. Top notes ${p.top.join(', ')}. ${inr(p.price30)} for 30 ml, ${inr(p.price)} for 50 ml. Cash on delivery in Pakistan.` : '',
    p && { '@context': 'https://schema.org', '@type': 'Product', name: p.name + ' Eau de Parfum', image: p.img, description: p.story, brand: { '@type': 'Brand', name: 'Mobee Scents' },
      aggregateRating: { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.reviews },
      offers: [30, 50].map(s => ({ '@type': 'Offer', name: s + ' ml', priceCurrency: 'PKR', price: s === 50 ? p.price : p.price30, availability: 'https://schema.org/InStock' })) })
  if (!all.length) return <p className="wrap">Loading…</p>; if (!p) return <p className="wrap">Perfume not found. <Link to="/shop">Back to shop</Link></p>
  const sections = [['The story', <p>{p.story}</p>], ['Scent notes', <div className="notes">{[['Top', p.top], ['Heart', p.heart], ['Base', p.base]].map(([k, v]) => <div key={k}><b>{k}</b><span>{v.join(', ')}</span></div>)}</div>], ['Best worn', <p>{p.wear}</p>], ['Delivery & returns', <p>Dispatched in 24–48 hours. 1–3 business days to Lahore, Karachi, Islamabad and Rawalpindi, 3–5 days elsewhere. Cash on delivery. Unopened bottles can be returned within 7 days.</p>]]
  return (<><section className="wrap pdp">
    <div className="pimg"><img src={p.img} alt={`${p.name} perfume bottle`}/></div>
    <div className="pinfo"><nav className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {p.name}</nav>
      <p className="mono">{p.family} · {p.gender}</p><h1>{p.name}</h1><p className="tg">{p.tagline}</p><Stars r={p.rating} n={p.reviews}/>
      <div className="bigprice"><b key={price} className="pop">{inr(price)}</b><span>{size} ml</span></div>
      <div className="sizes2">{[[30, p.price30], [50, p.price]].map(([s, pr]) => <button key={s} className={s === size ? 'on' : ''} onClick={() => setSize(s)}><b>{s} ml</b><span>{inr(pr)}</span></button>)}</div>
      <div className="buy"><button className="btn" onClick={() => add(p, size)}>Add to bag</button><button className="btn alt" onClick={() => { add(p, size); nav('/cart') }}>Buy now</button></div>
      <a className="wal" href={waLink(`Hi Mobee Scents, I want to order ${p.name} (${size} ml).`)} target="_blank" rel="noreferrer">Or order on WhatsApp →</a>
      <div className="perf"><Bar l="Longevity" v={p.longevity}/><Bar l="Projection" v={p.sillage}/></div>
      <div className="acc">{sections.map(([t, c], i) => <div key={t} className={open === i ? 'open' : ''}><button onClick={() => setOpen(open === i ? -1 : i)}><span>{t}</span><i>+</i></button><div className="ans">{c}</div></div>)}</div></div></section>
    <section className="wrap"><div className="head"><h2>You may also like</h2></div><div className="grid">{all.filter(x => x.id !== p.id && (x.family === p.family || x.gender === p.gender)).slice(0, 4).map((x, i) => <Card key={x.id} p={x} i={i}/>)}</div></section></>)
}
