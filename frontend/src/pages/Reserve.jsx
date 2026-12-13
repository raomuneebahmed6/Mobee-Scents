import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, inr, listPrice } from '../api.js'
import { useCart } from '../cart.jsx'
import { useSEO, useReveal } from '../seo.js'
import { RESERVE } from '../reserve.js'
import PHOTOS from '../notePhotos.json'

const photo = n => { const hit = PHOTOS.find(([k]) => new RegExp(k, 'i').test(n)); return `/img/notes/${hit ? hit[1] : 'musk'}.webp` }

export default function Reserve() {
  const [all, setAll] = useState([]), { add, px } = useCart()
  useEffect(() => { getProducts().then(setAll) }, [])
  useSEO('Mobee Reserve: Our Signature Perfume Collection', 'Six hand-picked Mobee Scents perfumes: our finest impressions for men and women, with their notes. 30 ml and 50 ml Eau de Parfum, cash on delivery in Pakistan.')
  const list = RESERVE.map(([id, line]) => [all.find(p => p.id === id), line]).filter(([p]) => p)
  useReveal(list.length)
  return (<div className="reserve">
    <header className="rhead">
      <h1>Mobee Reserve</h1>
      <p>Six perfumes we would put our name behind first. Scroll slowly.</p>
      <nav aria-label="Reserve perfumes">{list.map(([p]) => <a key={p.id} href={'#' + p.id}><img src={p.img.replace('.webp', '-cut.webp')} alt=""/><span>{p.name}</span></a>)}</nav>
    </header>
    {list.map(([p, line]) => (
      <section className="rch rv" id={p.id} key={p.id}>
        <Link className="rimg" to={'/product/' + p.id}><img src={`/img/reserve/${p.id}.webp`} alt={`${p.name} impression perfume by Mobee Scents`} width="800" height="1200" loading="lazy"/></Link>
        <div className="rtext">
          <h2>{p.name}</h2>
          <p className="rline">{line}</p>
          <p className="rmeta">{p.family} impression for {p.gender === 'Unisex' ? 'everyone' : p.gender.toLowerCase()}</p>
          <p>{p.story}</p>
          <dl>{[['Top', p.top], ['Heart', p.heart], ['Base', p.base]].map(([t, notes]) => <div key={t}><dt>{t}</dt><dd>{notes.slice(0, 4).map(n => <span key={n}><img src={photo(n)} alt="" loading="lazy"/>{n}</span>)}</dd></div>)}</dl>
          <div className="rbuy">{[50, 30].map(s => <button key={s} onClick={() => add(p, s, listPrice(p, s))}><b>{inr(px(listPrice(p, s)))}</b><span>Add {s} ml</span></button>)}<Link to={'/product/' + p.id}>Full details</Link></div>
        </div>
      </section>))}
  </div>)
}
