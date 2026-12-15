import { S } from '../site.js'
import { Link } from 'react-router-dom'
import { useSEO, useReveal } from '../seo.js'
import { waLink } from '../api.js'
import Banner from '../Banner.jsx'
import { ABOUT_SEO, STORY, ABOUT_PARTS } from '../about.js'
import { aboutLd } from '../productSeo.js'

export default function About() {
  const a = S.about
  useSEO(ABOUT_SEO.title, ABOUT_SEO.desc, aboutLd(ABOUT_SEO), '/about'); useReveal('about')
  return (<div className="about-page">
    <section className="wrap"><Banner name="ourstory" title={a.bannerTitle} text={a.bannerText}/></section>
    <section className="wrap astory">
      <article className="anote rv"><h2>{a.storyTitle}</h2>{STORY.map(t => <p key={t}>{t}</p>)}<b>{a.signature}</b></article>
      <img className="rv" src="/img/banners/about.webp?v=3" alt="Mobee Scents impression perfumes, Creed Aventus, Gucci Flora and Dior Sauvage, in natural light" width="1200" height="900"/>
    </section>
    <section className="wrap aparts">{ABOUT_PARTS.map(([h, t]) => <article className="rv" key={h}><h2>{h}</h2><p>{t}</p></article>)}</section>
    <section className="wrap acta"><Link className="btn" to="/shop">Shop our perfumes</Link><a className="btn alt" href={waLink('Hi Mobee Scents, I have a question.')} target="_blank" rel="noreferrer">Talk to us on WhatsApp</a></section>
  </div>)
}
