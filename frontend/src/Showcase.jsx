import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { inr } from './api.js'
import { useCart } from './cart.jsx'

// Home page turntable: arched photos of the bottles stand on an oval tray and take turns at the front.
export const SHOWCASE = ['creed-aventus', 'gucci-rush', 'dior-sauvage', 'tuscan-leather', 'miss-dior', 'janan-sports', 'janan-gold']

export default function Showcase({ products, onColor }) {
  const list = SHOWCASE.map(id => products.find(p => p.id === id)).filter(Boolean)
  const [at, setAt] = useState(0), [paused, setPaused] = useState(false), touch = useRef(null)
  const { add, px } = useCart()
  const n = list.length, cur = n ? list[((at % n) + n) % n] : null
  useEffect(() => { cur && onColor?.(cur.color) }, [cur?.color])
  useEffect(() => {
    if (!n || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setAt(a => a + 1), 3500)
    return () => clearInterval(t)
  }, [n, paused])
  return (
    <div className="show" style={{ '--c': cur?.color || '#000' }} aria-roledescription="carousel" aria-label="Featured perfumes"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={e => { touch.current = e.touches[0].clientX }}
      onTouchEnd={e => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 40) setAt(a => a + (d < 0 ? 1 : -1)) }}>
      <div className="stage3">
        <div className="tray" aria-hidden="true"/>
        {list.map((p, i) => {
          // k = places from the front: 0 is the front one, negative stands to the left
          let k = (((i - at) % n) + n) % n; if (k > n / 2) k -= n
          const far = Math.min(Math.abs(k), 3)
          return <button key={p.id} className={'bt k' + far} style={{ '--s': Math.sign(k), zIndex: 10 - far }} tabIndex={far > 2 ? -1 : 0}
            onClick={() => setAt(at + k)} aria-label={'Show ' + p.name} aria-current={p === cur}>
            <img src={`/img/card/${p.id}.webp?v=4`} width="800" height="1000" alt={`${p.name} impression perfume by Mobee Scents`} fetchPriority={i === 0 ? 'high' : 'auto'}/></button>
        })}
      </div>
      {cur && <div className="now">
        <button className="arw" onClick={() => setAt(at - 1)} aria-label="Previous perfume">‹</button>
        <div className="nowt" aria-live="polite">
          <h2><Link to={'/product/' + cur.id}>{cur.name}</Link></h2>
          <p>{cur.tagline}</p>
          <b>{inr(px(cur.price))} <small>50 ml</small></b>
          <div className="nowb"><button className="btn" onClick={() => add(cur, 50, cur.price)}>Add to cart</button><Link className="btn alt" to={'/product/' + cur.id}>View details</Link></div>
        </div>
        <button className="arw" onClick={() => setAt(at + 1)} aria-label="Next perfume">›</button>
      </div>}
    </div>)
}
