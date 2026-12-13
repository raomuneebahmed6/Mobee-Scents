import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, inr, listPrice } from '../api.js'
import { useCart } from '../cart.jsx'
import { useSEO, useReveal } from '../seo.js'
import { RESERVE } from '../reserve.js'
import Banner from '../Banner.jsx'

export default function Reserve() {
  const [all, setAll] = useState([]), { add, px } = useCart()
  useEffect(() => { getProducts().then(setAll) }, [])
  useSEO('Mobee Reserve: Our Signature Perfume Collection', 'Six hand-picked Mobee Scents perfumes: our finest impressions for men and women, with their notes. 30 ml and 50 ml Eau de Parfum, delivered across Pakistan.')
  const list = RESERVE.map(([id, line]) => [all.find(p => p.id === id), line]).filter(([p]) => p)
  useReveal(list.length)
  return (<div className="resv">
    <section className="wrap">
      <Banner name="premium" title="Mobee Scents premium perfumes" text="Mobee Reserve: six perfumes we put our name behind first."/>
      <div className="rgrid">{list.map(([p, line]) => (
        <article className="rcard rv" key={p.id}>
          <Link className="rpic" to={'/product/' + p.id}><img src={`/img/reserve/${p.id}.webp`} alt={`${p.name} impression perfume by Mobee Scents`} width="800" height="1200" loading="lazy"/></Link>
          <h2>{p.name}</h2><p className="rline">{line}</p>
          <p className="rnotes">{[...p.top.slice(0, 2), ...p.heart.slice(0, 1), ...p.base.slice(0, 2)].join(', ')}</p>
          <div className="rbtns">{[50, 30].map(s => <button key={s} onClick={() => add(p, s, listPrice(p, s))}><b>{inr(px(listPrice(p, s)))}</b><span>Add {s} ml</span></button>)}</div>
        </article>))}</div>
    </section>
  </div>)
}
