import { Link } from 'react-router-dom'
import { inr } from './api.js'
export const Card = ({ p, i }) => (
  <Link to={`/product/${p.id}`} className="card">
    <div className="arch"><img src={p.img} alt={p.name} loading="lazy"/>{p.badge && <span className="tag">{p.badge}</span>}</div>
    <div className="meta"><span>{String(i + 1).padStart(2, '0')}</span><div><h3>{p.name}</h3><small>{p.tagline}</small></div><b>{inr(p.price30)}<i>+</i></b></div>
  </Link>)
