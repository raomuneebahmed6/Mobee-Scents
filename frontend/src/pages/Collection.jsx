import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProducts, inr } from '../api.js'
import { Card } from '../components.jsx'
import Banner, { COLLECTION_BANNER } from '../Banner.jsx'
import { COLLECTIONS, bySlug } from '../collections.js'
import { useSEO, useReveal } from '../seo.js'
import { useCart } from '../cart.jsx'
export default function Collection() {
  const { slug } = useParams(), c = bySlug(slug), [ps, setPs] = useState([]), [open, setOpen] = useState(0), { px } = useCart()
  useEffect(() => { getProducts().then(setPs) }, [])
  const list = c ? ps.filter(c.test) : []
  useReveal(slug + list.length)
  useSEO(c ? `${c.h1} | Mobee Scents` : 'Collection | Mobee Scents', c ? c.desc : '', c && { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: c.h1, description: c.desc },
    { '@type': 'ItemList', itemListElement: list.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: location.origin + '/product/' + p.id })) },
    { '@type': 'FAQPage', mainEntity: c.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] })
  if (!c) return <p className="wrap">Collection not found. <Link to="/shop">Back to shop</Link></p>
  const low = list.length ? Math.min(...list.map(p => p.price30)) : 0
  return (<><section className="wrap"><nav className="crumb"><Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / {c.name}</nav>
    <Banner name={COLLECTION_BANNER[slug]} title={c.h1}/>
    <div className="head"><span className="mono">{list.length} fragrances{low ? ` · from ${inr(px(low))}` : ''}</span></div>
    <p className="cintro">{c.intro}</p>
    <div className="grid">{list.map((p, i) => <Card key={p.id} p={p} i={i}/>)}</div></section>
    <section className="wrap seo"><h2>{c.body[0]}</h2><p>{c.body[1]}</p></section>
    <section className="wrap faq" style={{ paddingTop: 0 }}><div className="head"><h2>Questions</h2></div><div className="fq">{c.faq.map(([q, a], i) => <div key={q} className={open === i ? 'open' : ''}><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}><span>{q}</span><i>+</i></button><div className="ans"><p>{a}</p></div></div>)}</div></section>
    <section className="wrap seo"><h2>More collections</h2><div className="needg">{COLLECTIONS.filter(x => x.slug !== slug).map(x => <Link key={x.slug} to={'/collection/' + x.slug}>{x.name}<i>→</i></Link>)}</div></section></>)
}
