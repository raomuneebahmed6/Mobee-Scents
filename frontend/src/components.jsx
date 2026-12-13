import { Link } from 'react-router-dom'
import { inr } from './api.js'
export const Bottle = ({ color, size = 140 }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 100 140" aria-hidden>
    <rect x="38" y="4" width="24" height="18" rx="3" fill="#1c1917"/><rect x="42" y="22" width="16" height="10" fill="#d6c48a"/>
    <rect x="14" y="32" width="72" height="100" rx="14" fill={color} opacity=".92"/>
    <rect x="22" y="40" width="10" height="84" rx="5" fill="#fff" opacity=".22"/>
    <rect x="30" y="68" width="40" height="26" rx="2" fill="#faf6ee" opacity=".92"/><rect x="36" y="76" width="28" height="3" fill="#1c1917"/><rect x="40" y="83" width="20" height="2" fill="#1c1917" opacity=".5"/>
  </svg>)
export const Card = ({ p }) => (
  <Link to={`/product/${p.id}`} className="card">
    <div className="art" ><img src={p.img} alt={p.name}/></div>
    <small>{p.family} · {p.gender}</small><h3>{p.name}</h3><em>{p.tagline}</em><b>from {inr(p.price30)}</b>
  </Link>)
