import { S } from './site.js'
import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { inr, getProducts, waLink } from './api.js'
import { useCart } from './cart.jsx'
export const Price = ({ list, cls = '' }) => {
  const { sale, px } = useCart()
  return <span className={'price ' + cls}><b>{inr(px(list))}</b>{sale.active && <><s>{inr(list)}</s><em className="off">−{sale.percent}%</em></>}</span>
}
export const Card = ({ p, i = 0 }) => {
  const { add, sale } = useCart()
  return (
    <article className="card" style={{ '--c': p.color }}>
      <div className="ph">
        <Link to={`/product/${p.id}`} aria-label={p.name}><img src={`/img/card/${p.id}.webp?v=4`} alt={`${p.name} impression perfume, 50 ml bottle`} width="800" height="1000" loading={i < 4 ? 'eager' : 'lazy'}/></Link>
        {sale.active && <span className="sale">{sale.label} −{sale.percent}%</span>}
        <div className="qa"><button onClick={() => add(p, 30, p.price30)}>Add 30 ml</button><button onClick={() => add(p, 50, p.price)}>Add 50 ml</button></div>
      </div>
      <Link to={`/product/${p.id}`} className="info">
        <h3>{p.name}</h3><small>{p.family} · {p.gender}</small>
        <div className="pr"><Price list={p.price30}/><span>30 ml, or 50 ml for {inr(p.price)}</span></div>
      </Link>
    </article>)
}
export const Stars = ({ r, n }) => <span className="stars">{'★'.repeat(Math.round(r))}<i>{'★'.repeat(5 - Math.round(r))}</i> <em>{r} ({n} {n === 1 ? 'review' : 'reviews'})</em></span>
export function Drawer() {
  const { items, open, setOpen, setQty, total, saved, add } = useCart(), nav = useNavigate(), [ps, setPs] = useState([])
  useEffect(() => { getProducts().then(setPs) }, [])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])
  const free = S.general.freeShip, left = free - total, pct = Math.min(100, Math.round(total / free * 100))
  const more = ps.filter(p => !items.some(i => i.id === p.id)).slice(0, 2)
  const waText = 'Hi Mobee Scents, I want to order:\n' + items.map(i => `${i.qty} x ${i.name} (${i.label || i.size + ' ml'}) = ${inr(i.price * i.qty)}`).join('\n') + `\nSubtotal: ${inr(total)}`
  const body = useRef(null)
  useEffect(() => { if (open && body.current) body.current.scrollTop = 0 }, [open])
  return (<>
    <div className={'scrim' + (open ? ' on' : '')} onClick={() => setOpen(false)}/>
    <aside className={'drawer' + (open ? ' on' : '')} aria-hidden={!open} aria-label="Shopping cart">
      <header><h3>Your cart</h3><button onClick={() => setOpen(false)} aria-label="Close">×</button></header>
      <div className="ship"><p>{items.length === 0 ? `Free shipping on orders above ${inr(free)}` : left > 0 ? <>Add <b>{inr(left)}</b> more for <b>free shipping</b></> : <>🎉 You unlocked <b>free shipping</b></>}</p><i><u style={{ width: pct + '%' }}/></i></div>
      <div className="dbody" ref={body}>
        {!items.length && <p className="empty">Your cart is empty.<br/><Link to="/shop" onClick={() => setOpen(false)}>Browse perfumes →</Link></p>}
        {items.map(i => <div className="dline" key={i.key}><img src={i.img} alt=""/><div><b>{i.name}</b><span>{i.label || i.size + ' ml'}</span>
          <div className="qty"><button onClick={() => setQty(i.key, i.qty - 1)} aria-label="Less">−</button>{i.qty}<button onClick={() => setQty(i.key, i.qty + 1)} aria-label="More">+</button><button className="rm" onClick={() => setQty(i.key, 0)} aria-label={'Remove ' + i.name}>Remove</button></div></div>
          <div className="dp"><b>{inr(i.price * i.qty)}</b>{i.was > i.price && <s>{inr(i.was * i.qty)}</s>}</div></div>)}
        {items.length > 0 && more.length > 0 && <div className="ups"><small className="mono">You may also like</small>{more.map(p => <div key={p.id}><img src={p.img} alt=""/><span>{p.name}<em>{p.tagline}</em></span><button onClick={() => add(p, 30, p.price30)}>+ 30 ml</button></div>)}</div>}
      </div>
      {items.length > 0 && <footer><div className="sub"><span>Subtotal</span><b>{inr(total)}</b></div>{saved > 0 && <p className="sv">You save {inr(saved)}</p>}
        <p className="note">Shipping calculated at checkout · Payment in advance</p>
        <button className="btn" onClick={() => { setOpen(false); nav('/cart') }}>Checkout</button>
        <a className="wal" href={waLink(waText)} target="_blank" rel="noreferrer">Order on WhatsApp instead</a></footer>}
    </aside></>)
}
