import { Link, useParams, useSearchParams } from 'react-router-dom'
import { POSTS, CATEGORIES, postBy, slugId, readMins, relatedTo } from '../posts.js'
import { S } from '../site.js'
import { waLink } from '../api.js'
import { useSEO } from '../seo.js'
import { postLd } from '../productSeo.js'
import Banner from '../Banner.jsx'

// Each article opens with its own banner, made from our bottle scenes.
const HERO = { 'office-perfumes-in-pakistan': 'classic', 'long-lasting-perfumes-in-pakistan': 'strong', 'winter-perfumes-for-men': 'oud',
  'what-is-an-impression-perfume': 'premium', 'how-to-make-perfume-last-longer': 'summer', 'edp-vs-edt': 'blendart', 'winter-wedding-perfumes': 'winter' }

export const PostCards = ({ list = POSTS }) => <div className="posts">{list.map(p => <Link key={p.slug} to={'/blog/' + p.slug} className="post">
  <span className="pthumb"><img src={`/img/blog/${p.thumb}.webp?v=2`} alt={p.title} width="1000" height="750" loading="lazy"/></span>
  <span className="pbody"><time dateTime={p.date}>{new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time><h3>{p.title}</h3><p>{p.desc}</p><span className="pmore">Read the article</span></span></Link>)}</div>

const nice = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

// The column beside every article: categories, more reading, where to follow us.
function Side({ post }) {
  const g = S.general
  return (<aside className="bside">
    <section><h2>Categories</h2><ul className="bcats">{CATEGORIES.map(c => <li key={c}><Link to={'/blog?cat=' + c}>{c}</Link><span>{POSTS.filter(p => p.cat === c).length}</span></li>)}</ul></section>
    <section><h2>Related articles</h2><ul className="brel">{relatedTo(post).map(p => <li key={p.slug}><Link to={'/blog/' + p.slug}>
      <img src={`/img/blog/${p.thumb}.webp?v=2`} alt="" width="96" height="72" loading="lazy"/><span>{p.title}</span></Link></li>)}</ul></section>
    <section><h2>Follow us</h2><p className="bfol"><a href={g.instagram} target="_blank" rel="noreferrer">Instagram</a><a href={g.facebook} target="_blank" rel="noreferrer">Facebook</a><a href={waLink('Hi Mobee Scents, I have a question.')} target="_blank" rel="noreferrer">WhatsApp</a></p></section>
    <section className="bcta"><h2>Not sure which scent?</h2><p>Answer a few questions, or try a tester first.</p><Link className="btn" to="/finder">Find your scent</Link><Link to="/testers">See testers</Link></section>
  </aside>)
}

export default function Blog() {
  const { slug } = useParams(), post = slug && postBy(slug), [q] = useSearchParams(), cat = CATEGORIES.includes(q.get('cat')) ? q.get('cat') : ''
  useSEO(post ? post.seoTitle : 'Perfume Guides and Tips | Mobee Scents Blog',
    post ? post.desc : 'Simple perfume guides from Mobee Scents: longevity, EDP and EDT, and what to wear for each occasion.',
    post ? postLd(post) : null)
  if (!post) return (<section className="wrap"><Banner name="blog" title={slug ? 'Article not found' : 'Perfume guides'} text="Simple answers about wearing and choosing perfume."/>
    <p className="bchips"><Link className={cat ? '' : 'on'} to="/blog">All</Link>{CATEGORIES.map(c => <Link key={c} className={cat === c ? 'on' : ''} to={'/blog?cat=' + c}>{c}</Link>)}</p>
    <PostCards list={cat ? POSTS.filter(p => p.cat === cat) : POSTS}/></section>)
  return (<><div className="wrap posthero"><Banner name={HERO[post.slug] || 'blog'} title={post.title}/></div>
  <div className="wrap bgrid"><article className="article"><p className="crumb"><Link to="/">Home</Link> / <Link to="/blog">Blog</Link> / <Link to={'/blog?cat=' + post.cat}>{post.cat}</Link></p>
    <p className="by">By the Mobee Scents team, updated <time dateTime={post.updated}>{nice(post.updated)}</time>, {readMins(post)} minute read</p>
    <p className="answer">{post.answer}</p>
    <nav className="toc" aria-label="In this article"><b>In this article</b><ol>{[...post.sec.map(x => x[0]), 'Perfumes to try', 'Common questions'].map(h => <li key={h}><a href={'#' + slugId(h)} onClick={e => { e.preventDefault(); document.getElementById(slugId(h))?.scrollIntoView({ behavior: 'smooth' }) }}>{h}</a></li>)}</ol></nav>
    {post.table && <div className="cmpw"><table className="cmpt"><thead><tr>{post.table.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
      <tbody>{post.table.rows.map(r => <tr key={r[0]}>{r.map((c, i) => i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>)}</tr>)}</tbody></table></div>}
    {post.sec.map(([h, paras, list]) => <section key={h} id={slugId(h)}><h2>{h}</h2>{paras.map(t => <p key={t}>{t}</p>)}{list && <ul>{list.map(t => <li key={t}>{t}</li>)}</ul>}</section>)}
    <section id="perfumes-to-try"><h2>Perfumes to try</h2><ul className="bpicks">{post.picks.map(([id, name, why]) => <li key={id}><Link to={'/product/' + id}>
      <img src={`/img/card/${id}.webp?v=4`} alt={name + ' impression perfume by Mobee Scents'} width="400" height="500" loading="lazy"/><b>{name}</b><span>{why}</span></Link></li>)}</ul></section>
    <section id="common-questions"><h2>Common questions</h2>{post.faq.map(([q, a]) => <div key={q} className="qa1"><h3>{q}</h3><p>{a}</p></div>)}</section>
    <p><Link className="btn" to="/shop">Shop all perfumes</Link></p></article>
    <Side post={post}/></div></>)
}
