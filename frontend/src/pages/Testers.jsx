import { S } from '../site.js'
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getProducts, inr } from '../api.js'
import { useCart } from '../cart.jsx'
import { Price } from '../components.jsx'
import Banner from '../Banner.jsx'
import { useSEO, useReveal } from '../seo.js'
// one tester pack: the customer picks every perfume that goes in it
function Pack({ b, ps }) {
  const [picks, setPicks] = useState([]), { addBox } = useCart(), full = picks.length === b.count
  // the same rule as order.php: a gift box never costs more than its bottles bought one by one
  const price = b.sizes && full ? Math.min(b.price, picks.reduce((sum, id, i) => sum + (ps.find(p => p.id === id)?.[b.sizes[i] === 30 ? 'price30' : 't10'] || 0), 0)) : b.price
  const toggle = id => setPicks(c => c.includes(id) ? c.filter(x => x !== id) : c.length < b.count ? [...c, id] : c)
  const names = picks.map((id, i) => ps.find(p => p.id === id)?.name + (b.sizes ? ` (${b.sizes[i]} ml)` : ''))
  return (<article className="pack">
    <img className="pkimg" src={'/' + b.img} alt={b.sizes ? `Mobee Scents ${b.name}` : `Mobee Scents tester pack with ${b.count} sprays of ${b.size}`} width="1000" height="750" loading="lazy"/>
    <div className="pkbody"><h2>{b.name}</h2><Price list={price}/>{b.sizes && !full && <small className="pkslots"> or less, by the perfumes you pick</small>}
      <p className="pkcount" aria-live="polite">{full ? 'Your pack is full.' : b.sizes ? `Choose your ${b.sizes[picks.length]} ml perfume.` : `Choose ${b.count - picks.length} more.`}</p>
      {b.sizes && picks.length > 0 && <p className="pkslots">{names.join(' + ')}</p>}
      <div className="pkpick">{ps.map(p => <button key={p.id} className={picks.includes(p.id) ? 'on' : ''} aria-pressed={picks.includes(p.id)} disabled={full && !picks.includes(p.id)} style={{ '--c': p.color }} onClick={() => toggle(p.id)}>{p.name}</button>)}</div>
      <button className="btn" disabled={!full} onClick={() => { addBox({ ...b, price }, '/' + b.img, picks, names.join(', ')); setPicks([]) }}>Add pack to cart</button></div>
  </article>)
}
export default function Testers() {
  const [ps, setPs] = useState([]), { boxes, add } = useCart()
  useEffect(() => { getProducts().then(setPs) }, []); useReveal(ps.length + boxes.length)
  useSEO('Perfume Testers and Tester Packs in Pakistan | Mobee Scents', 'Try before you buy: 5 ml and 10 ml perfume testers and tester packs you fill yourself. Delivery all over Pakistan.')
  const img = id => ps.find(p => p.id === id)?.img
  return (<><section className="wrap"><Banner name="testers" title={S.testers.bannerTitle} text={S.testers.bannerText}/>
    <p className="cintro">{S.testers.intro}</p>
    <div className="packs">{boxes.filter(b => !b.sizes).map(b => <Pack key={b.id} b={b} ps={ps}/>)}</div></section>
    <section className="wrap seo"><h2>{S.testers.singleTitle}</h2>
      <div className="trows">{ps.map(p => <div className="trow rv" key={p.id}><Link to={`/product/${p.id}?size=10`} aria-label={'Open the ' + p.name + ' tester and press the sprayer'}><img className="tscene" src={`/img/scene/${p.id}-10ml.webp`} alt={p.name + ' 10 ml tester'} width="800" height="1000" loading="lazy"/></Link><div><b>{p.name}</b><small>{p.tagline}</small></div>
        <button onClick={() => add(p, 5, p.t5)}>5 ml · {inr(p.t5)}</button><button onClick={() => add(p, 10, p.t10)}>10 ml · {inr(p.t10)}</button></div>)}</div></section></>)
}

export function Gifts() {
  const [ps, setPs] = useState([]), { boxes } = useCart()
  useEffect(() => { getProducts().then(setPs) }, []); useReveal(ps.length + boxes.length)
  useSEO('Perfume Gift Boxes in Pakistan: 30 ml and 10 ml | Mobee Scents', 'Fill a perfume gift box yourself: one 30 ml bottle with one or two 10 ml sprays. Delivery all over Pakistan.')
  return (<section className="wrap"><div className="head"><h1>Gift boxes</h1></div>
    <p className="cintro">Pick the perfumes yourself: one 30 ml bottle with one or two 10 ml sprays in the same box.</p>
    <div className="packs">{boxes.filter(b => b.sizes).map(b => <Pack key={b.id} b={b} ps={ps}/>)}</div></section>)
}
