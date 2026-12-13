import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProducts, inr } from '../api.js'
import { useCart } from '../cart.jsx'
const Bar = ({ l, v }) => <div className="meter"><span>{l}</span><i><u style={{ width: v * 10 + '%' }}/></i></div>
export default function Product() {
  const { id } = useParams(), nav = useNavigate(), { add } = useCart(), [p, setP] = useState(null), [done, setDone] = useState(false), [size, setSize] = useState(50)
  useEffect(() => { getProducts().then(l => setP(l.find(x => x.id === id) || false)) }, [id])
  if (p === null) return <p className="wrap">Loading…</p>; if (!p) return <p className="wrap">Perfume not found.</p>
  return (<section className="wrap pdp">
    <div className="arch pimg"><img src={p.img} alt={p.name}/></div>
    <div><small>{p.family} · {p.gender} · ★ {p.rating} ({p.reviews})</small><h1>{p.name}</h1><em>{p.tagline}</em><h2 className="price">{inr(size === 50 ? p.price : p.price30)}</h2><div className="pills">{[50, 30].map(s => <button key={s} className={s === size ? 'on' : ''} onClick={() => setSize(s)}>{s} ml</button>)}</div>
      <h4>The story</h4><p>{p.story}</p>
      <h4>Best worn</h4><p>{p.wear}</p><h4>Notes</h4><div className="notes">{[['Top', p.top], ['Heart', p.heart], ['Base', p.base]].map(([k, v]) => <div key={k}><b>{k}</b><span>{v.join(', ')}</span></div>)}</div>
      <Bar l="Longevity" v={p.longevity}/><Bar l="Sillage" v={p.sillage}/>
      <div className="row"><button className="btn" onClick={() => { add(p, size); setDone(true) }}>{done ? 'Added ✓' : 'Add to cart'}</button>
        <button className="btn ghost" onClick={() => { add(p, size); nav('/cart') }}>Buy now</button></div></div></section>)
}
