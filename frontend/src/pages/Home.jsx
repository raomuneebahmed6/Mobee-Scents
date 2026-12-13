import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../api.js'
import { Card } from '../components.jsx'
const MOODS = [['Fresh', 'Clean & bright', '#2f5d62'], ['Woody', 'Deep & grounded', '#5a3a22'], ['Oriental', 'Warm & spiced', '#8a3a1c'], ['Musk', 'Soft & skin-close', '#9a6b6b']]
export default function Home() {
  const [ps, setPs] = useState([]); useEffect(() => { getProducts().then(setPs) }, [])
  const hero = ps.find(p => p.id === 'tuscan-leather') || ps[0]
  return (<>
    <section className="hero"><div className="ht"><small>New season · Fine fragrances</small>
      <h1>Wear your <em>mood,</em><br/>not just a scent.</h1>
      <p>Eight iconic fragrances in 50 ml and 30 ml. Pick a mood, find your signature, pay when it arrives.</p>
      <div className="row"><Link className="btn" to="/shop">Shop the collection</Link><a className="lnk" href="#moods" onClick={e => { e.preventDefault(); document.getElementById('moods').scrollIntoView({ behavior: 'smooth' }) }}>Find by mood ↓</a></div></div>
      {hero && <Link to={'/product/' + hero.id} className="hv"><div className="arch tall"><img src={hero.img} alt={hero.name}/></div><div className="sticker">{hero.name}<br/><b>from Rs. {hero.price30.toLocaleString('en-IN')}</b></div></Link>}</section>
    <div className="marquee"><div>{Array(8).fill('Cash on delivery · Nationwide · 50 ml & 30 ml · Long lasting · ').map((t, i) => <span key={i}>{t}</span>)}</div></div>
    <section className="wrap" id="moods"><div className="head"><h2>Shop by <em>mood</em></h2><Link to="/shop" className="lnk">View all →</Link></div>
      <div className="moods">{MOODS.map(([n, d, c]) => <Link key={n} to={'/shop?f=' + n} className="mood" style={{ background: c }}><small>{d}</small><h3>{n}</h3><span>→</span></Link>)}</div></section>
    <section className="wrap"><div className="head"><h2>Most <em>loved</em></h2></div><div className="grid">{ps.slice(0, 4).map((p, i) => <Card key={p.id} p={p} i={i}/>)}</div></section>
    <section className="story" id="about"><div className="wrap"><small>Our story</small><h2>Scent is the shortest road <em>to a memory.</em></h2>
      <p>Mobee Scents curates the fragrances people actually reach for — leather and smoke, fresh citrus, warm amber, clean musk. Smaller 30 ml bottles let you try a new signature without the big commitment.</p></div></section>
  </>)
}
