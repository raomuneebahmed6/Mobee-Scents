import { useEffect, useRef, useState } from 'react'
import PHOTOS from './notePhotos.json'
import SPOTS from './sprayer.json'
import Spray from './Spray.jsx'
import spraySound from './spraySound.js'

// Press the sprayer on the photograph: the real cap lifts off, a real pump is underneath, it mists and the notes float out.
const photo = n => { const hit = PHOTOS.find(([k]) => new RegExp(k, 'i').test(n)); return `/img/notes/${hit ? hit[1] : 'musk'}.webp` }
const PLACES = [[13, 16], [87, 14], [14, 36], [86, 34], [13, 56], [87, 54], [13, 76], [87, 74], [30, 90], [70, 90]]
// Nothing sprays by itself: the first click only takes the cap off; after that every press of the pump is one spray.
function usePress(id) {
  const [open, setOpen] = useState(false), [shots, setShots] = useState(0), timer = useRef()
  useEffect(() => { setOpen(false); setShots(0); return () => clearTimeout(timer.current) }, [id])
  const press = () => {
    if (!open) return setOpen(true)
    clearTimeout(timer.current); timer.current = setTimeout(spraySound, 120)
    setShots(n => n + 1)
  }
  return [open, shots, press, () => { clearTimeout(timer.current); setOpen(false); setShots(0) }]
}
// the notes leave the nozzle with the mist and travel out to their places
const Notes = ({ p, from }) => <ul className="bubbles" aria-label="Fragrance notes">{[...new Set([...p.top, ...p.heart, ...p.base])].slice(0, PLACES.length).map((n, i) => <li key={n} style={{ left: PLACES[i][0] + '%', top: PLACES[i][1] + '%', '--sx': from[0] + '%', '--sy': from[1] + '%', '--t': 1050 + i * 130 + 'ms' }}><i aria-hidden="true"><img src={photo(n)} alt="" width="180" height="180"/></i><span>{n}</span></li>)}</ul>
const box = ([x, y, w, h]) => ({ left: x / 10 + '%', top: y / 12.5 + '%', width: w / 10 + '%', height: h / 12.5 + '%' })
export default function Sprayer({ p }) {
  const [open, shots, press, shut] = usePress(p.id), s = SPOTS[p.id]
  if (!s) return null
  const [x, y, w, h] = s.cap, pw = w * .94, ph = pw * 496 / 426, px = x + (w - pw) / 2, py = y + h - ph
  const nozzle = [(px + pw * .75) / 10, (py + ph * .15) / 12.5]
  return (<div className={'rs' + (open ? ' on' : '') + (shots ? ' fired' : '')}>
    <img className="rs-wall" src={`/img/spray/${p.id}-wall.webp?v=2`} alt="" style={box(s.wall)}/>
    <img className="rs-base" src={`/img/spray/pump-${s.metal}-base.webp`} alt="" style={box([px, py + ph * .4, pw, ph * .6])}/>
    <img className="rs-head" key={'h' + shots} src={`/img/spray/pump-${s.metal}-head.webp`} alt="" style={{ ...box([px, py, pw, ph * .44]), '--d': '0s' }}/>
    <img className="rs-cap" src={`/img/spray/${p.id}-cap.webp`} alt="" style={box(s.cap)}/>
    {shots > 0 && <span className="rs-mist" key={shots} style={{ left: nozzle[0] + '%', top: nozzle[1] + '%' }}><Spray/></span>}
    <button className="rs-press" onClick={press} aria-label={'Press the sprayer to see the notes of ' + p.name} style={box([x - 30, y - 20, w + 60, h + 40])}/>
    {!shots && <button className="rs-hint" onClick={press}>{open ? 'Now press the pump' : 'Take the cap off'}</button>}
    {shots > 0 && <Notes p={p} from={nozzle}/>}
    {open && <button className="rs-shut" onClick={shut}>Put the cap back</button>}
  </div>)
}

// The testers: the same press, on the tester photograph. Cap and nozzle places are percentages of the 4:5 picture.
// head and patch come from the source photo (1122 x 1402); patch is in the 800 x 1000 picture
const pct = (x0, y0, x1, y1) => `inset(${y0 / 14.02}% ${100 - x1 / 11.22}% ${100 - y1 / 14.02}% ${x0 / 11.22}%)`
const VIALS = {
  10: { cap: [43.7, 13.5, 56.2, 34.1], nozzle: [52.4, 26.1], head: [516, 340, 608, 424], patch: [365, 239, 71, 63] },
  5: { cap: [44.3, 32.1, 56.1, 48.3], nozzle: [52, 40.4], head: [521, 541, 603, 616], patch: [369, 382, 63, 57] },
}
export function TesterSprayer({ p, size }) {
  const [open, shots, press, shut] = usePress(p.id + size), v = VIALS[size]
  const [l, t, r, b] = v.cap, [hx, hy, hr, hb] = v.head
  const base = `/img/scene/${p.id}-${size}ml`
  return (<div className={'rs' + (open ? ' on' : '') + (shots ? ' fired' : '')}>
    <img className="rs-bare" src={base + '-open.webp?v=2'} alt=""/>
    <img className="rs-nohead" src={base + '-nohead.webp?v=2'} alt="" style={box([v.patch[0] * 1.25, v.patch[1] * 1.25, v.patch[2] * 1.25, v.patch[3] * 1.25])}/>
    <div className="rs-tip" style={{ clipPath: `inset(0 0 ${100 - hb / 14.02}% 0)` }}><img key={'t' + shots} src={base + '-open.webp?v=2'} alt="" style={{ clipPath: pct(hx, hy, hr, hb), '--d': '0s' }}/></div>
    <img className="rs-lid" src={base + '.webp?v=2'} alt="" style={{ clipPath: `inset(${t}% ${100 - r}% ${100 - b}% ${l}% round 6px)`, transformOrigin: `${(l + r) / 2}% ${(t + b) / 2}%` }}/>
    {shots > 0 && <span className="rs-mist" key={shots} style={{ left: v.nozzle[0] + '%', top: v.nozzle[1] + '%' }}><Spray/></span>}
    <button className="rs-press" onClick={press} aria-label={'Spray the ' + size + ' ml tester of ' + p.name} style={{ left: l - 6 + '%', top: t - 3 + '%', width: r - l + 12 + '%', height: b - t + 14 + '%' }}/>
    {!shots && <button className="rs-hint" onClick={press}>{open ? 'Now press the pump' : 'Take the cap off'}</button>}
    {shots > 0 && <Notes p={p} from={v.nozzle}/>}
    {open && <button className="rs-shut" onClick={shut}>Put the cap back</button>}
  </div>)
}
