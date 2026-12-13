import { useState } from 'react'
import { Link } from 'react-router-dom'
import { inr } from './api.js'
import { useCart } from './cart.jsx'
import PHOTOS from './notePhotos.json'

// Home: pick a mood, see the perfumes that match it and how each one unfolds on the skin.
const MOODS = [
  ['Bold and spicy', ['dior-sauvage', 'one-million', 'afnan-9pm']],
  ['Dark and smoky', ['tuscan-leather', 'black-oud', 'red-tobacco']],
  ['Fresh and clean', ['janan-sports', 'pacific-chill', 'reef-33']],
  ['Soft and sweet', ['arabian-tonka', 'romantic-coffee', 'silk-musk']],
  ['Fruity and bright', ['creed-aventus', 'gucci-rush', 'janan-gold']],
  ['Floral', ['gucci-flora', 'miss-dior', 'jadore']],
]
const photo = n => { const hit = PHOTOS.find(([k]) => new RegExp(k, 'i').test(n)); return `/img/notes/${hit ? hit[1] : 'musk'}.webp` }

export default function Moods({ products }) {
  const [m, setM] = useState(0), [k, setK] = useState(0), { add, px } = useCart()
  const list = MOODS[m][1].map(id => products.find(p => p.id === id)).filter(Boolean), p = list[k] || list[0]
  if (!p) return null
  return (<section className="moods" style={{ '--c': p.color }}><div className="wrap">
    <h2>What is your mood today?</h2>
    <div className="mtabs" role="group" aria-label="Choose a mood">{MOODS.map(([name], i) => <button key={name} aria-pressed={i === m} className={i === m ? 'on' : ''} onClick={() => { setM(i); setK(0) }}>{name}</button>)}</div>
    <div className="mcard" key={p.id}>
      <Link className="mart" to={'/product/' + p.id}>
        <img className="mbottle" src={p.img.replace('.webp', '-cut.webp')} alt={p.name + ' impression perfume'} loading="lazy"/>
        {[p.top[0], p.heart[0], p.base[0]].filter(Boolean).map((n, i) => <img key={n} className={'mnote n' + i} src={photo(n)} alt="" loading="lazy"/>)}
      </Link>
      <div className="minfo">
        <h3>{p.name}</h3><p className="mline">{p.tagline}</p>
        <ol>{[['First spray', p.top], ['After an hour', p.heart], ['What stays', p.base]].filter(([, v]) => v.length).map(([t, v]) => <li key={t}><b>{t}</b><span>{v.join(', ')}</span></li>)}</ol>
        <div className="mbuy"><button className="btn" onClick={() => add(p, 50, p.price)}>Add 50 ml, {inr(px(p.price))}</button><button className="btn alt" onClick={() => add(p, 5, p.t5)}>Try 5 ml, {inr(px(p.t5))}</button></div>
        <div className="mpick">{list.map((x, i) => <button key={x.id} className={x.id === p.id ? 'on' : ''} onClick={() => setK(i)}>{x.name}</button>)}</div>
      </div>
    </div>
  </div></section>)
}
