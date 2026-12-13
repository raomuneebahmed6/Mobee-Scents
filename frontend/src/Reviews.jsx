import { useEffect, useState } from 'react'
import { Stars } from './components.jsx'

// Customer reviews for one perfume. New ones are held until the owner approves them (api/review-admin.php).
export default function Reviews({ p }) {
  const [list, setList] = useState([]), [open, setOpen] = useState(false), [rating, setRating] = useState(0), [msg, setMsg] = useState(''), [sent, setSent] = useState(false), [busy, setBusy] = useState(false)
  useEffect(() => {
    let live = true; setList([]); setOpen(false); setSent(false); setMsg(''); setRating(0)
    fetch('/api/review.php?id=' + p.id).then(r => r.json()).then(d => live && Array.isArray(d) && setList(d)).catch(() => {})
    return () => { live = false }
  }, [p.id])
  const avg = list.length ? Math.round(list.reduce((a, r) => a + r.rating, 0) / list.length * 10) / 10 : 0
  const send = async e => {
    e.preventDefault()
    if (!rating) return setMsg('Please choose a star rating')
    setBusy(true); setMsg('')
    try {
      const res = await fetch('/api/review.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(e.target)), id: p.id, rating }) })
      const d = await res.json()
      if (d.ok) setSent(true); else setMsg(d.error || 'Could not send your review')
    } catch { setMsg('Could not send your review, please check your internet and try again') }
    setBusy(false)
  }
  return (<section className="wrap previews" id="reviews">
    <div className="revhead"><div><h2>Customer reviews</h2>{list.length ? <Stars r={avg} n={list.length}/> : <p>No reviews yet. Worn {p.name}? Be the first to tell others.</p>}</div>
      {!open && <button className="btn" onClick={() => setOpen(true)}>Write a review</button>}</div>
    {open && (sent ? <p className="revdone" role="status">Thank you. Your review will show here once we have checked it.</p> :
      <form className="revform" onSubmit={send}>
        <fieldset><legend>Your rating</legend>{[1, 2, 3, 4, 5].map(n => <button type="button" key={n} className={n <= rating ? 'on' : ''} aria-label={n + ' stars'} aria-pressed={rating === n} onClick={() => setRating(n)}>★</button>)}</fieldset>
        <label>Name<input name="name" required minLength="2" maxLength="40" autoComplete="name"/></label>
        <label>City (optional)<input name="city" maxLength="40" autoComplete="address-level2"/></label>
        <label className="full">Your review<textarea name="text" required minLength="10" maxLength="600" rows="4"/></label>
        <input className="hp" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true"/>
        {msg && <p className="full err" role="alert">{msg}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send review'}</button>
      </form>)}
    <ul>{list.map((r, i) => <li key={i}><Stars r={r.rating} n={1}/><p>{r.text}</p><b>{r.name}{r.city && ', ' + r.city}</b><small>{r.date}</small></li>)}</ul>
  </section>)
}
