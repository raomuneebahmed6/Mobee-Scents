import { Link } from 'react-router-dom'
import { useSEO, useReveal } from '../seo.js'
import { waLink } from '../api.js'
import { ABOUT_SEO, STORY_TITLE, STORY, ABOUT_PARTS } from '../about.js'
import { aboutLd } from '../productSeo.js'

export default function About() {
  useSEO(ABOUT_SEO.title, ABOUT_SEO.desc, aboutLd(ABOUT_SEO), '/about'); useReveal('about')
  return (<div className="about-page">
    <section className="wrap ahead"><h1>About Mobee Scents</h1><p>A perfume brand from Lahore, started in April 2026.</p></section>
    <section className="wrap astory">
      <article className="anote rv"><h2>{STORY_TITLE}</h2>{STORY.map(t => <p key={t}>{t}</p>)}<b>Mamo and Bhanja, Mobee Scents</b></article>
      <img className="rv" src="/img/banners/about.webp?v=2" alt="Twelve Mobee Scents perfumes displayed on a walnut and gold rack" width="1200" height="900"/>
    </section>
    <section className="wrap aparts">{ABOUT_PARTS.map(([h, t]) => <article className="rv" key={h}><h2>{h}</h2><p>{t}</p></article>)}</section>
    <section className="wrap acta"><Link className="btn" to="/shop">Shop our perfumes</Link><a className="btn alt" href={waLink('Hi Mobee Scents, I have a question.')} target="_blank" rel="noreferrer">Talk to us on WhatsApp</a></section>
  </div>)
}
