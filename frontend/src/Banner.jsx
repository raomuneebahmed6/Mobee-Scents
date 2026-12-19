import { Link } from 'react-router-dom'

// Page banner: our bottles on a scene. The words are real text, so search engines read them.
export const COLLECTION_BANNER = { 'perfumes-for-men': 'men', 'perfumes-for-women': 'women', 'office-perfumes': 'office', 'summer-perfumes': 'summer',
  'winter-perfumes': 'winter', 'strong-long-lasting-perfumes': 'strong', 'unisex-perfumes': 'unisex', 'perfumes-under-3000': 'value', 'oud-perfumes': 'oud',
  'mobee-luxury': 'luxury', 'mobee-premium': 'premium-set', 'mobee-classic': 'classic' }
const LIGHT = ['shop', 'women', 'office', 'value', 'testers', 'premium', 'classic']

export default function Banner({ name, title, text, to, cta, href, as: H = 'h1' }) {
  return (<div className={'ban ' + name + (LIGHT.includes(name) ? ' light' : '')}>
    <picture><source media="(max-width:700px)" srcSet={`/img/banners/${name}-m.webp?v=6`}/>
      <img src={`/img/banners/${name}.webp?v=6`} alt="Mobee Scents perfume bottles" width="1536" height="700"/></picture>
    <div className="bant"><H>{title}</H>{text && <p>{text}</p>}
      {to && <Link className="btn" to={to}>{cta}</Link>}{href && <a className="btn" href={href} target="_blank" rel="noreferrer">{cta}</a>}</div></div>)
}
