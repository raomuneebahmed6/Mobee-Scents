import { Link } from 'react-router-dom'
import { inr } from './api.js'
import { useCart } from './cart.jsx'
export const Card = ({ p, i = 0 }) => {
  const { add } = useCart()
  return (
    <article className="card rv" style={{ '--d': (i % 4) * 80 + 'ms' }}>
      <div className="ph">
        <Link to={`/product/${p.id}`} aria-label={p.name}><img src={p.img} alt={`${p.name} perfume bottle`} loading="lazy"/></Link>
        <span className="chip">{p.family}</span>{p.badge && <span className="chip b">{p.badge}</span>}
        <div className="qa"><button onClick={() => add(p, 30)}>+ 30 ml<b>{inr(p.price30)}</b></button><button onClick={() => add(p, 50)}>+ 50 ml<b>{inr(p.price)}</b></button></div>
      </div>
      <Link to={`/product/${p.id}`} className="info">
        <div><h3>{p.name}</h3><small>{p.tagline}</small></div>
        <div className="pr"><b>{inr(p.price30)}</b><span>30 ml · 50 ml {inr(p.price)}</span></div>
      </Link>
    </article>)
}
export const Stars = ({ r, n }) => <span className="stars">{'★'.repeat(Math.round(r))}<i>{'★'.repeat(5 - Math.round(r))}</i> <em>{r} ({n} reviews)</em></span>
