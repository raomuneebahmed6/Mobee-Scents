import { useEffect, useState } from 'react'
import { useSEO } from '../seo.js'
import { Link } from 'react-router-dom'
import { useCart } from '../cart.jsx'
import { inr, placeOrder, waLink } from '../api.js'
export default function Cart() {
  useSEO('Your Bag | Mobee Scents','Review your bag and check out with cash on delivery.')
  useEffect(() => { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); return () => m.remove() }, [])
  const { items, setQty, total, clear, saved } = useCart(), [f, setF] = useState({ name: '', phone: '', address: '', city: '', pincode: '' }), [err, setErr] = useState(''), [ok, setOk] = useState(null), [busy, setBusy] = useState(false)
  const submit = async e => { e.preventDefault(); setErr(''); setBusy(true)
    try { const r = await placeOrder({ ...f, items: items.map(i => ({ id: i.id, size: i.size, qty: i.qty, picks: i.picks })) }); clear(); setOk(r) } catch (x) { setErr(x.message) } setBusy(false) }
  if (ok) return <section className="wrap center"><h1>Thank you! 🎉</h1><p>Order <b>{ok.orderId}</b> placed — pay {inr(ok.total)} on delivery.</p><p>Please send us your order number on WhatsApp so we can confirm it.</p><a className="btn alt" href={waLink(`Hi Mobee Scents, I placed order ${ok.orderId} for ${inr(ok.total)}. Please confirm.`)} target="_blank" rel="noreferrer">Confirm on WhatsApp</a> <Link className="btn" to="/shop">Continue shopping</Link></section>
  if (!items.length) return <section className="wrap center"><h2>Your cart is empty</h2><Link className="btn" to="/shop">Browse perfumes</Link></section>
  return (<section className="wrap cartgrid"><div><h2>Your cart</h2>
    {items.map(i => <div className="line" key={i.key}><img src={i.img} alt=""/><div><b>{i.name} · {i.label || i.size + ' ml'}</b><span>{inr(i.price)}{i.was > i.price && <s> {inr(i.was)}</s>}</span></div>
      <div className="qty"><button onClick={() => setQty(i.key, i.qty - 1)}>−</button>{i.qty}<button onClick={() => setQty(i.key, i.qty + 1)}>+</button></div></div>)}
    {saved > 0 && <p className="sv">You save {inr(saved)}</p>}<h3 className="tot">Total: {inr(total)}</h3><p className="note">Orders above Rs. 3,500 get free shipping; a flat fee applies below that.</p></div>
    <form onSubmit={submit}><h2>Delivery (Cash on Delivery)</h2>
      {[['name', 'Full name'], ['phone', 'Phone'], ['address', 'Address'], ['city', 'City'], ['pincode', 'Pincode']].map(([k, l]) => <input key={k} required placeholder={l} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}/>)}
      {err && <p className="err">{err}</p>}<p className="advnote"><b>We prefer advance payment.</b> It confirms your order and builds trust on both sides. <a href={waLink(`Hi Mobee Scents, I want to pay in advance for: ${items.map(i => `${i.qty} x ${i.name} ${i.label || i.size + ' ml'}`).join(', ')}. Total ${inr(total)}.`)} target="_blank" rel="noreferrer">Pay in advance on WhatsApp</a>. Choosing cash on delivery? Please order only if you will receive and pay for the parcel; a returned parcel costs a small brand both ways.</p><button className="btn" disabled={busy}>{busy ? 'Placing…' : 'Place order'}</button></form></section>)
}
