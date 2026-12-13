import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { getProducts, inr } from '../api.js'
import { useCart } from '../cart.jsx'
import { Price } from '../components.jsx'
import Banner from '../Banner.jsx'
import { useSEO, useReveal } from '../seo.js'
export default function Testers() {
  const [ps, setPs] = useState([]), { boxes, addBox, add } = useCart()
  useEffect(() => { getProducts().then(setPs) }, []); useReveal(ps.length + boxes.length)
  useSEO('Perfume Testers and Discovery Boxes in Pakistan | Mobee Scents', 'Try before you buy: 5 ml and 10 ml perfume testers and four-fragrance discovery boxes. Cash on delivery across Pakistan.')
  const img = id => ps.find(p => p.id === id)?.img
  return (<><section className="wrap"><Banner name="testers" title="Testers and discovery boxes" text="Try it on your own skin before you buy the full bottle."/>
    <p className="cintro">Live with a scent for a few weeks before you commit to a full bottle. Every fragrance comes as a 5 ml or 10 ml tester, and our boxes bundle four fragrances at a lower price per ml.</p>
    <div className="boxg">{boxes.map((b, i) => <article key={b.id} className="box rv" style={{ '--d': i * 80 + 'ms' }}>
      <div className="mosaic">{b.includes.map(id => <img key={id} src={img(id)} alt="" loading="lazy"/>)}</div>
      <h3>{b.name}</h3><p>{b.includes.map(id => ps.find(p => p.id === id)?.name).filter(Boolean).join(' · ')}</p>
      <div className="brow"><Price list={b.price}/><button className="btn" onClick={() => addBox(b, img(b.includes[0]))}>Add box</button></div></article>)}</div></section>
    <section className="wrap seo"><h2>Single testers</h2>
      <div className="trows">{ps.map(p => <div className="trow rv" key={p.id}><Link to={`/product/${p.id}?size=10`} aria-label={'Open the ' + p.name + ' tester and press the sprayer'}><img className="tscene" src={`/img/scene/${p.id}-10ml.webp`} alt={p.name + ' 10 ml tester'} width="800" height="1000" loading="lazy"/></Link><div><b>{p.name}</b><small>{p.tagline}</small></div>
        <button onClick={() => add(p, 5, p.t5)}>5 ml · {inr(p.t5)}</button><button onClick={() => add(p, 10, p.t10)}>10 ml · {inr(p.t10)}</button></div>)}</div></section></>)
}
