import { useEffect, useState } from 'react'
import { useSEO } from '../seo.js'
import { Link } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { inr, placeOrder, waLink } from '../api.js'
export default function Cart() {
  useSEO('Your Cart | Mobee Scents','Review your cart and check out. Orders are paid in advance.')
  useEffect(() => { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); return () => m.remove() }, [])
  const { items, setQty, total, clear, saved } = useCart(), [f, setF] = useState({ name: '', phone: '', address: '', city: '', pincode: '' }), [err, setErr] = useState(''), [ok, setOk] = useState(null), [busy, setBusy] = useState(false)
  const submit = async e => { e.preventDefault(); setErr(''); setBusy(true)
    try { const r = await placeOrder({ ...f, items: items.map(i => ({ id: i.id, size: i.size, qty: i.qty, picks: i.picks })) }); clear(); setOk(r) } catch (x) { setErr(x.message) } setBusy(false) }
  if (ok) return <section className="wrap center"><h1>Order received</h1><p>Order <b>{ok.orderId}</b>, total {inr(ok.total)}.</p><p>Last step: send us your order number on WhatsApp. We reply with the payment details and pack your parcel once the payment arrives.</p><a className="btn wa-btn" href={waLink(`Hi Mobee Scents, I placed order ${ok.orderId} for ${inr(ok.total)}. Please send the payment details.`)} target="_blank" rel="noreferrer">Send order number and pay</a> <Link className="btn alt" to="/shop">Continue shopping</Link></section>
  if (!items.length) return <section className="wrap center"><h2>Your cart is empty</h2><Link className="btn" to="/shop">Browse perfumes</Link></section>
  return (<section className="wrap cartgrid"><div><h2>Your cart</h2>
    {items.map(i => <div className="line" key={i.key}><img src={i.img} alt=""/><div><b>{i.name} · {i.label || i.size + ' ml'}</b><span>{inr(i.price)}{i.was > i.price && <s> {inr(i.was)}</s>}</span></div>
      <div className="qty"><button onClick={() => setQty(i.key, i.qty - 1)}>−</button>{i.qty}<button onClick={() => setQty(i.key, i.qty + 1)}>+</button></div></div>)}
    {saved > 0 && <p className="sv">You save {inr(saved)}</p>}<h3 className="tot">Total: {inr(total)}</h3><p className="note">Orders above Rs. 3,500 get free shipping; a flat fee applies below that.</p></div>
    <form onSubmit={submit}><h2>Delivery details</h2>
      {[['name', 'Full name'], ['phone', 'Phone'], ['address', 'Address'], ['city', 'City'], ['pincode', 'Pincode']].map(([k, l]) => <input key={k} required placeholder={l} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}/>)}
      {err && <p className="err">{err}</p>}<p className="advnote"><b>Payment is in advance.</b> Place the order, then send us your order number on WhatsApp. Payment details come from our numbers only: +92 300 6622266 or +92 333 1322717. Questions first? <a href={waLink(`Hi Mobee Scents, I have a question about my cart: ${items.map(i => `${i.qty} x ${i.name} ${i.label || i.size + ' ml'}`).join(', ')}. Total ${inr(total)}.`)} target="_blank" rel="noreferrer">Ask on WhatsApp</a>.</p><button className="btn" disabled={busy}>{busy ? 'Placing…' : 'Place order'}</button></form></section>)
}
