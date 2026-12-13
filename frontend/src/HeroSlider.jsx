import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

// Home banners. Artwork: brand/make_slides.py
const SLIDES = [
  ['tuscan-leather', 'Tuscan Leather', 'is back', 'Saffron, raspberry and dark leather'],
  ['gucci-flora', 'Gucci Flora', 'in bloom', 'A sweet white floral for her'],
  ['creed-aventus', 'Creed Aventus', 'walk in first', 'Smoky pineapple for him'],
  ['miss-dior', 'Miss Dior', 'all grace', 'Peony, rose and soft vanilla'],
]
export default function HeroSlider() {
  const [i, setI] = useState(0), [hold, setHold] = useState(false), x = useRef(null)
  const go = n => setI((n + SLIDES.length) % SLIDES.length)
  useEffect(() => {
    if (hold || window.matchMedia('(prefers-reduced-motion:reduce)').matches) return
    const t = setTimeout(() => go(i + 1), 5000); return () => clearTimeout(t)
  }, [i, hold])
  return (<section className="hslide" aria-roledescription="carousel" aria-label="Featured perfumes" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
    onTouchStart={e => { x.current = e.touches[0].clientX }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - x.current; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1)) }}>
    {SLIDES.map(([id, name, line, text], n) => <Link key={id} to={'/product/' + id} className={'hs' + (n === i ? ' on' : '')} aria-hidden={n !== i} tabIndex={n === i ? 0 : -1}>
      <picture><source media="(max-width:700px)" srcSet={`/img/slides/${id}-m.webp`}/><img src={`/img/slides/${id}.webp`} alt={`${name} impression perfume by Mobee Scents`} width="1920" height="800" loading={n ? 'lazy' : 'eager'}/></picture>
      <span className="hstext"><b>{name}</b><em>{line}</em><small>{text}</small><i>Shop now</i></span></Link>)}
    <button className="hsa l" onClick={() => go(i - 1)} aria-label="Previous banner">‹</button><button className="hsa r" onClick={() => go(i + 1)} aria-label="Next banner">›</button>
    <div className="hsdots">{SLIDES.map(([id, name], n) => <button key={id} className={n === i ? 'on' : ''} onClick={() => go(n)} aria-label={'Show ' + name}/>)}</div>
  </section>)
}
