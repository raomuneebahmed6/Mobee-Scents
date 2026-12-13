import { Link, useParams } from 'react-router-dom'
import { POSTS, postBy } from '../posts.js'
import { useSEO } from '../seo.js'
import { postLd } from '../productSeo.js'
import Banner from '../Banner.jsx'

export const PostCards = () => <div className="posts">{POSTS.map(p => <Link key={p.slug} to={'/blog/' + p.slug} className="post">
  <span className="pthumb"><img src={`/img/card/${p.img}.webp`} alt="" width="800" height="1000" loading="lazy"/><img className="plogo" src="/img/logo-white.png" alt="Mobee Scents"/></span>
  <span className="pbody"><time dateTime={p.date}>{new Date(p.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</time><h3>{p.title}</h3><p>{p.desc}</p><span className="pmore">Read the article</span></span></Link>)}</div>

export default function Blog() {
  const { slug } = useParams(), post = slug && postBy(slug)
  useSEO(post ? `${post.title} | Mobee Scents` : 'Perfume Guides and Tips | Mobee Scents Blog',
    post ? post.desc : 'Simple perfume guides from Mobee Scents: longevity, EDP and EDT, and what to wear for each occasion.',
    post ? postLd(post) : null)
  if (!post) return <section className="wrap"><Banner name="blog" title={slug ? 'Article not found' : 'Perfume guides'} text="Simple answers about wearing and choosing perfume."/><PostCards/></section>
  return (<article className="wrap article"><p className="crumb"><Link to="/">Home</Link> / <Link to="/blog">Blog</Link></p>
    <h1>{post.title}</h1><p className="cintro">{post.desc}</p>
    {post.body.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}
    <p><Link className="btn" to="/shop">Shop all perfumes</Link></p></article>)
}
