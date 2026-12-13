import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, BRAND } from '../api.js'
import { Card } from '../components.jsx'
export default function Home() {
  const [ps, setPs] = useState([]); useEffect(() => { getProducts().then(setPs) }, [])
  return (<>
    <section className="hero"><div><small>Fine fragrances</small><h1>Find the scent<br/>that is yours.</h1>
      <p>{BRAND} brings you iconic niche and designer-inspired fragrances — Tuscan Leather, Aventus, Sauvage and more — in 50 ml and 30 ml sizes, delivered nationwide.</p>
      <Link className="btn" to="/shop">Explore the collection</Link></div></section>
    <section className="wrap"><h2>Bestsellers</h2><div className="grid">{ps.slice(0, 4).map(p => <Card key={p.id} p={p}/>)}</div></section>
    <section className="band">{[['Cash on Delivery','Nationwide, pay at your door'],['Long lasting','Strong projection and longevity'],['Two sizes','50 ml and 30 ml']].map(([a,b]) => <div key={a}><b>{a}</b><span>{b}</span></div>)}</section>
  </>)
}
