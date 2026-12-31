import { Link, useParams } from 'react-router-dom'
import { POSTS, postBy } from '../posts.js'
import { useSEO } from '../seo.js'
import { postLd } from '../productSeo.js'
import Banner from '../Banner.jsx'

// Each article opens with its own banner, made from our bottle scenes.
const HERO = { 'office-perfumes-in-pakistan': 'classic', 'long-lasting-perfumes-in-pakistan': 'strong', 'winter-perfumes-for-men': 'oud',
  'what-is-an-impression-perfume': 'premium', 'how-to-make-perfume-last-longer': 'summer', 'edp-vs-edt': 'blendart', 'winter-wedding-perfumes': 'winter' }

export const PostCards = () => <div className="posts">{POSTS.map(p => <Link key={p.slug} to={'/blog/' + p.slug} className="post">
  <span className="pthumb"><img src={`/img/blog/${p.thumb}.webp`} alt={p.title} width="1000" height="750" loading="lazy"/></span>
  <span className="pbody"><time dateTime={p.date}>{new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time><h3>{p.title}</h3><p>{p.desc}</p><span className="pmore">Read the article</span></span></Link>)}</div>

const nice = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export default function Blog() {
  const { slug } = useParams(), post = slug && postBy(slug)
  useSEO(post ? post.seoTitle : 'Perfume Guides and Tips | Mobee Scents Blog',
    post ? post.desc : 'Simple perfume guides from Mobee Scents: longevity, EDP and EDT, and what to wear for each occasion.',
    post ? postLd(post) : null)
  if (!post) return <section className="wrap"><Banner name="blog" title={slug ? 'Article not found' : 'Perfume guides'} text="Simple answers about wearing and choosing perfume."/><PostCards/></section>
  return (<><div className="wrap posthero"><Banner name={HERO[post.slug] || 'blog'} title={post.title}/></div>
  <article className="wrap article"><p className="crumb"><Link to="/">Home</Link> / <Link to="/blog">Blog</Link></p>
    <p className="by">By the Mobee Scents team, updated <time dateTime={post.updated}>{nice(post.updated)}</time></p>
    <p className="answer">{post.answer}</p>
    {post.table && <div className="cmpw"><table className="cmpt"><thead><tr>{post.table.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
      <tbody>{post.table.rows.map(r => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>)}</tr>)}</tbody></table></div>}
    {post.sec.map(([h, paras, list]) => <section key={h}><h2>{h}</h2>{paras.map(t => <p key={t}>{t}</p>)}{list && <ul>{list.map(t => <li key={t}>{t}</li>)}</ul>}</section>)}
    <section><h2>Perfumes to try</h2><ul className="picksl">{post.picks.map(([id, name, why]) => <li key={id}><Link to={'/product/' + id}>{name}</Link>: {why}</li>)}</ul></section>
    <section><h2>Common questions</h2>{post.faq.map(([q, a]) => <div key={q} className="qa1"><h3>{q}</h3><p>{a}</p></div>)}</section>
    <p><Link className="btn" to="/shop">Shop all perfumes</Link></p>
    <section><h2>Read next</h2><ul>{POSTS.filter(p => p.slug !== post.slug).map(p => <li key={p.slug}><Link to={'/blog/' + p.slug}>{p.title}</Link></li>)}</ul></section></article></>)
}
