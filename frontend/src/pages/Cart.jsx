import { useEffect, useState } from 'react'
import { useSEO } from '../seo.js'
import { Link } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { inr, placeOrder, waLink } from '../api.js'
import { S } from '../site.js'
import { track } from '../tags.js'

// one delivery fee for all Pakistan; backend/api/order.php adds the same amount
const SHIP = 350

// where to send the money, shown before and after the order
function PayTo() {
  const p = S.payment
  return (<div className="payto"><b>Pay in advance: {p.methods.join(' or ')}</b>
    {p.numbers.map(n => <button type="button" key={n} onClick={() => navigator.clipboard?.writeText(n.replace(/\s/g, ''))} aria-label={'Copy ' + n}><span>{n}</span><em>copy</em></button>)}
    {p.accountName && <small>Account name: {p.accountName}</small>}</div>)
}
export default function Cart() {
  useSEO('Your Cart | Mobee Scents', 'Review your cart and check out. Orders are paid in advance by Easypaisa or JazzCash.')
  useEffect(() => { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); return () => m.remove() }, [])
  const { items, setQty, total, clear, saved } = useCart(), [f, setF] = useState({ name: '', phone: '', address: '', city: '', pincode: '' }), [method, setMethod] = useState(S.payment.methods[0]), [err, setErr] = useState(''), [ok, setOk] = useState(null), [busy, setBusy] = useState(false)
  useEffect(() => { if (items.length) track('checkout', { value: total }) }, [])
  const submit = async e => { e.preventDefault(); setErr(''); setBusy(true)
    try { const r = await placeOrder({ ...f, method, items: items.map(i => ({ id: i.id, size: i.size, qty: i.qty, picks: i.picks })) }); track('order', { value: r.total, id: r.orderId }); clear(); setOk({ ...r, method }) } catch (x) { setErr(x.message) } setBusy(false) }
  useEffect(() => { if (ok) window.scrollTo(0, 0) }, [ok])
  if (ok) return <section className="wrap center done"><div className="tick" aria-hidden="true">✓</div><h1>Thank you!</h1><p>Your order has been received. <b>Our team will contact you for confirmation.</b></p><p>Order <b>{ok.orderId}</b>, total {inr(ok.total)}.</p><p>Send {inr(ok.total)} by {ok.method} to one of these numbers, then WhatsApp us the payment screenshot with your order number. We pack your parcel once the payment arrives.</p><PayTo/>
    <a className="btn wa-btn" href={waLink(`Hi Mobee Scents, I placed order ${ok.orderId} for ${inr(ok.total)} and I am paying by ${ok.method}. I will send the screenshot here.`)} target="_blank" rel="noreferrer">Send payment screenshot</a> <Link className="btn alt" to={'/track?order=' + ok.orderId}>Track this order</Link></section>
  if (!items.length) return <section className="wrap center"><h2>Your cart is empty</h2><Link className="btn" to="/shop">Browse perfumes</Link></section>
  return (<section className="wrap cartgrid"><div><h2>Your cart</h2>
    {items.map(i => <div className="line" key={i.key}><img src={i.img} alt=""/><div><b>{i.name} · {i.label || i.size + ' ml'}</b><span>{inr(i.price)}{i.was > i.price && <s> {inr(i.was)}</s>}</span></div>
      <div className="qty"><button onClick={() => setQty(i.key, i.qty - 1)}>−</button>{i.qty}<button onClick={() => setQty(i.key, i.qty + 1)}>+</button><button className="rm" onClick={() => setQty(i.key, 0)} aria-label={'Remove ' + i.name}>Remove</button></div></div>)}
    {saved > 0 && <p className="sv">You save {inr(saved)}</p>}<p className="sumline"><span>Subtotal</span><b>{inr(total)}</b></p><p className="sumline"><span>Delivery, all Pakistan</span><b>{inr(SHIP)}</b></p><h3 className="tot">Total: {inr(total + SHIP)}</h3></div>
    <form onSubmit={submit}><h2>Delivery details</h2>
      {[['name', 'Full name'], ['phone', 'Phone'], ['address', 'Address'], ['city', 'City'], ['pincode', 'Pincode']].map(([k, l]) => <input key={k} required placeholder={l} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}/>)}
      <div className="chipset paym" role="group" aria-label="Payment method">{S.payment.methods.map(m => <button type="button" key={m} className={method === m ? 'on' : ''} aria-pressed={method === m} onClick={() => setMethod(m)}>{m}</button>)}</div>
      <PayTo/>
      {err && <p className="err">{err}</p>}<p className="advnote">Place the order first so you have an order number, then send the money and the screenshot. Questions? <a href={waLink(`Hi Mobee Scents, I have a question about my cart. Total ${inr(total + SHIP)}.`)} target="_blank" rel="noreferrer">Ask on WhatsApp</a>.</p><button className="btn" disabled={busy}>{busy ? 'Placing…' : 'Place order'}</button></form></section>)
}
