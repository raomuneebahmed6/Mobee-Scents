import { useEffect, useState } from 'react'
import PHOTOS from './notePhotos.json'
import SPOTS from './sprayer.json'
import Spray from './Spray.jsx'
import spraySound from './spraySound.js'

// Press the sprayer on the photograph: the real cap lifts off, a real pump is underneath, it mists and the notes float out.
const photo = n => { const hit = PHOTOS.find(([k]) => new RegExp(k, 'i').test(n)); return `/img/notes/${hit ? hit[1] : 'musk'}.webp` }
const PLACES = [[13, 16], [87, 14], [14, 36], [86, 34], [13, 56], [87, 54], [13, 76], [87, 74], [30, 90], [70, 90]]
const box = ([x, y, w, h]) => ({ left: x / 10 + '%', top: y / 12.5 + '%', width: w / 10 + '%', height: h / 12.5 + '%' })
export default function Sprayer({ p }) {
  const [shots, setShots] = useState(0), open = shots > 0, s = SPOTS[p.id]
  useEffect(() => setShots(0), [p.id])
  if (!s) return null
  const spray = () => { spraySound(); setShots(n => n + 1) }
  const [x, y, w, h] = s.cap, pw = w * .94, ph = pw * 496 / 426, px = x + (w - pw) / 2, py = y + h - ph
  const notes = [...new Set([...p.top, ...p.heart, ...p.base])].slice(0, PLACES.length)
  return (<div className={'rs' + (open ? ' on' : '')}>
    <img className="rs-wall" src={`/img/spray/${p.id}-wall.webp?v=2`} alt="" style={box(s.wall)}/>
    <img className="rs-base" src={`/img/spray/pump-${s.metal}-base.webp`} alt="" style={box([px, py + ph * .4, pw, ph * .6])}/>
    <img className="rs-head" key={'h' + shots} src={`/img/spray/pump-${s.metal}-head.webp`} alt="" style={box([px, py, pw, ph * .44])}/>
    <img className="rs-cap" src={`/img/spray/${p.id}-cap.webp`} alt="" style={box(s.cap)}/>
    {open && <span className="rs-mist" key={shots} style={{ left: (px + pw * .75) / 10 + '%', top: (py + ph * .15) / 12.5 + '%' }}><Spray/></span>}
    <button className="rs-press" onClick={spray} aria-label={'Press the sprayer to see the notes of ' + p.name} style={box([x - 30, y - 20, w + 60, h + 40])}/>
    {!open && <button className="rs-hint" onClick={spray}>Press to spray</button>}
    {open && <ul className="bubbles" aria-label="Fragrance notes">{notes.map((n, i) => <li key={n} style={{ left: PLACES[i][0] + '%', top: PLACES[i][1] + '%', '--t': 200 + i * 200 + 'ms' }}><i aria-hidden="true"><img src={photo(n)} alt="" width="180" height="180"/></i><span>{n}</span></li>)}</ul>}
    {open && <button className="rs-shut" onClick={() => setShots(0)}>Put the cap back</button>}
  </div>)
}
