import { Link } from 'react-router-dom'
import { POLICIES, UPDATED } from '../policies.js'
import { useSEO } from '../seo.js'

export default function Policy({ slug }) {
  const p = POLICIES.find(x => x.slug === slug)
  useSEO(p.title, p.desc, p.faq ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } : null)
  return (<section className="wrap policy"><p className="crumb"><Link to="/">Home</Link> / {p.name}</p>
    <h1>{p.name}</h1><p className="by">Last updated <time dateTime={UPDATED}>{new Date(UPDATED).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
    <p>{p.intro}</p>
    {p.sec.map(([h, paras, list]) => <div key={h}><h2>{h}</h2>{paras.map(t => <p key={t}>{t}</p>)}{list && <ul>{list.map(t => <li key={t}>{t}</li>)}</ul>}</div>)}
    {p.faq && <><h2>Common questions</h2>{p.faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}<p><Link className="btn" to="/shop">Shop all perfumes</Link></p></>}
    <p className="pmorel">{POLICIES.filter(x => x.slug !== slug).map(x => <Link key={x.slug} to={'/' + x.slug}>{x.name}</Link>)}</p></section>)
}
