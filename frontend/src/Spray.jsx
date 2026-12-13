import { useEffect, useRef } from 'react'

// A real atomiser: a narrow cone of very fine droplets that slow in the air, drift down and glint.
export default function Spray() {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dpr = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight, g = c.getContext('2d')
    c.width = W * dpr; c.height = H * dpr; g.scale(dpr, dpr)
    const ox = W * .507, oy = H * .62, R = Math.random, spread = () => (R() + R() + R() - 1.5) / 1.5
    const make = (n, fn) => Array.from({ length: n }, fn)
    const drops = make(900, () => { const a = -.5 + spread() * .42, v = W * (.25 + R() * R() * 1.35); return { born: R() * .42, life: .7 + R() * 1.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .35 + R() * R() * 1.5, glint: R() < .045, ph: R() * 6.3 } })
    const fog = make(26, () => { const a = -.5 + spread() * .3, v = W * (.2 + R() * .55); return { born: R() * .4, life: 1.1 + R() * .9, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: W * (.012 + R() * .02) } })
    const at = (p, t) => { const k = 3.4, d = (1 - Math.exp(-k * t)) / k; return [ox + p.vx * d + Math.sin(t * 3 + (p.ph || 0)) * 3 * t, oy + p.vy * d + H * .035 * t * t] }
    let raf, start
    const draw = now => {
      start ??= now; const T = (now - start) / 1000; g.clearRect(0, 0, W, H); let alive = false
      for (const p of fog) {
        const t = T - p.born; if (t > p.life) continue; alive = true; if (t < 0) continue
        const [x, y] = at(p, t), f = t / p.life, r = p.r * (1 + f * 5), gr = g.createRadialGradient(x, y, 0, x, y, r)
        gr.addColorStop(0, `rgba(255,255,255,${.13 * (1 - f)})`); gr.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill()
      }
      for (const p of drops) {
        const t = T - p.born; if (t > p.life) continue; alive = true; if (t < 0) continue
        const [x, y] = at(p, t), [px, py] = at(p, Math.max(0, t - .016)), a = Math.min(1, t * 12) * (1 - t / p.life)
        g.strokeStyle = `rgba(255,255,255,${a * .85})`; g.lineWidth = p.r; g.lineCap = 'round'
        g.beginPath(); g.moveTo(px, py); g.lineTo(x + .01, y); g.stroke()
        if (p.glint) {
          const s = 2 + 5 * Math.max(0, Math.sin(t * 11 + p.ph)) * (1 - t / p.life)
          g.strokeStyle = `rgba(255,248,225,${a})`; g.lineWidth = .8
          g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke()
        }
      }
      if (alive) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])
  return <canvas ref={ref} className="spraycv" aria-hidden="true"/>
}
