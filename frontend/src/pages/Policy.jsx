import { Link } from 'react-router-dom'
import { POLICIES, UPDATED } from '../policies.js'
import { useSEO } from '../seo.js'

export default function Policy({ slug }) {
  const p = POLICIES.find(x => x.slug === slug)
  useSEO(p.title, p.desc)
  return (<section className="wrap policy"><p className="crumb"><Link to="/">Home</Link> / {p.name}</p>
    <h1>{p.name}</h1><p className="by">Last updated <time dateTime={UPDATED}>{new Date(UPDATED).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p>
    <p>{p.intro}</p>
    {p.sec.map(([h, paras, list]) => <div key={h}><h2>{h}</h2>{paras.map(t => <p key={t}>{t}</p>)}{list && <ul>{list.map(t => <li key={t}>{t}</li>)}</ul>}</div>)}
    <p className="pmorel">{POLICIES.filter(x => x.slug !== slug).map(x => <Link key={x.slug} to={'/' + x.slug}>{x.name}</Link>)}</p></section>)
}
