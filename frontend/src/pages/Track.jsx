import { useState } from 'react'
import { useSEO } from '../seo.js'
import { inr, waLink } from '../api.js'

const STEPS = [['new', 'Order placed'], ['paid', 'Payment received'], ['packed', 'Packed'], ['shipped', 'On the way'], ['delivered', 'Delivered']]
export default function Track() {
  useSEO('Track Your Order | Mobee Scents', 'Check the status of your Mobee Scents order with your order number and phone number.')
  const [id, setId] = useState(new URLSearchParams(window.location.search).get('order') || ''), [phone, setPhone] = useState(''), [o, setO] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const go = async e => {
    e.preventDefault(); setErr(''); setO(null); setBusy(true)
    try {
      const r = await fetch('/api/track.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, phone }) })
      const d = await r.json(); if (!r.ok) throw new Error(d.error); setO(d)
    } catch (x) { setErr(x.message || 'Could not check just now') }
    setBusy(false)
  }
  const at = o ? STEPS.findIndex(s => s[0] === o.status) : -1
  return (<section className="wrap trackpage"><h1>Track your order</h1><p>Enter your order number and the phone number you ordered with.</p>
    <form className="cform" onSubmit={go}><label>Order number<input required value={id} onChange={e => setId(e.target.value)} placeholder="MS2612..."/></label>
      <label>Phone number<input required value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel"/></label>
      {err && <p className="err">{err}</p>}<button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Check status'}</button></form>
    {o && <div className="tresult"><h2>Order {o.id}</h2><p>Total {inr(o.total)}</p>
      {o.status === 'cancelled' ? <p className="err">This order was cancelled.</p>
        : <ol className="tsteps">{STEPS.map(([k, l], i) => <li key={k} className={i <= at ? 'on' : ''}>{l}</li>)}</ol>}
      {o.tracking && <p>Courier: <b>{o.courier || 'Courier'}</b>, tracking number <b>{o.tracking}</b></p>}
      <a className="btn alt" href={waLink(`Hi Mobee Scents, please update me about order ${o.id}.`)} target="_blank" rel="noreferrer">Ask on WhatsApp</a></div>}
  </section>)
}
