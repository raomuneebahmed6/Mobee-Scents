import { useEffect, useRef } from 'react'

// A real atomiser: a narrow cone of very fine droplets that slow in the air, drift down and glint.
export default function Spray({ delay = 0 }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dpr = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight, g = c.getContext('2d')
    c.width = W * dpr; c.height = H * dpr; g.scale(dpr, dpr)
    const ox = W * .2, oy = H * .6, R = Math.random, spread = () => (R() + R() + R() - 1.5) / 1.5
    const make = (n, fn) => Array.from({ length: n }, fn)
    // one press of the pump, one burst: a dense narrow cone of dust-fine droplets inside a soft vapour
    const born = () => delay + .08 + R() * R() * .4
    const drops = make(2000, () => { const a = -.2 + spread() * .46, v = W * (.2 + R() * R() * 1.5); return { born: born(), life: .35 + R() * R() * 1.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .25 + R() * R() * R() * 1.3, o: .35 + R() * .65, ph: R() * 6.3 } })
    const fog = make(90, () => { const a = -.2 + spread() * .34, v = W * (.12 + R() * .8); return { born: born(), life: .7 + R() * 1.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: W * (.008 + R() * .018) } })
    const at = (p, t) => { const k = 4.2, d = (1 - Math.exp(-k * t)) / k; return [ox + p.vx * d + Math.sin(t * 3 + (p.ph || 0)) * 3 * t, oy + p.vy * d + H * .035 * t * t] }
    let raf, start
    const draw = now => {
      start ??= now; const T = (now - start) / 1000; g.clearRect(0, 0, W, H); let alive = false
      for (const p of fog) {
        const t = T - p.born; if (t > p.life) continue; alive = true; if (t < 0) continue
        const [x, y] = at(p, t), f = t / p.life, r = p.r * (1 + f * 4.5), gr = g.createRadialGradient(x, y, 0, x, y, r)
        gr.addColorStop(0, `rgba(255,255,255,${.24 * (1 - f)})`); gr.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill()
      }
      for (const p of drops) {
        const t = T - p.born; if (t > p.life) continue; alive = true; if (t < 0) continue
        const [x, y] = at(p, t), [px, py] = at(p, Math.max(0, t - .016)), a = Math.min(1, t * 14) * (1 - t / p.life) * p.o
        g.strokeStyle = `rgba(255,255,255,${a * .85})`; g.lineWidth = p.r; g.lineCap = 'round'
        g.beginPath(); g.moveTo(px, py); g.lineTo(x + .01, y); g.stroke()
      }
      if (alive) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="spraycv" aria-hidden="true"/>
}
