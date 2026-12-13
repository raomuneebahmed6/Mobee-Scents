import { useEffect, useState } from 'react'
import PHOTOS from './notePhotos.json'
import Spray from './Spray.jsx'
import spraySound from './spraySound.js'
import PUMPS from './pumps.json'

// Press the sprayer: the cap lifts off, the bottle mists and the notes float out around it.
// note name -> ingredient photo in /img/notes (first match wins), shared with brand/make_cards.py
const photo = n => { const hit = PHOTOS.find(([k]) => new RegExp(k, 'i').test(n)); return `/img/notes/${hit ? hit[1] : 'musk'}.webp` }
// scattered around and over the bottle, in the order the mist reaches them
const SPOTS = [[18, 17], [40, 9], [68, 20], [86, 10], [24, 41], [82, 49], [11, 65], [34, 57], [67, 71], [36, 81], [87, 84], [55, 37], [13, 87], [90, 29], [63, 89]]
export default function Sprayer({ p, size }) {
  const [shots, setShots] = useState(0), open = shots > 0
  useEffect(() => setShots(0), [p.id])
  const src = p.img.replace('.webp', size === 50 ? '-cut.webp' : `-${size}ml-cut.webp`)
  const notes = [...new Set([...p.top, ...p.heart, ...p.base])].slice(0, SPOTS.length)
  const spray = () => { spraySound(); setShots(s => s + 1) }
  const metal = size < 30 ? 'black' : PUMPS[p.id] || 'silver'
  return (
    <div className={'spr' + (open ? ' on' : '')}>
      <div className={'flask s' + size}>
        <img className="body" src={src} alt={`${p.name} impression perfume, ${size} ml bottle`} fetchPriority="high"/>
        <span className="pump">
          <img className="pbase" src={`/img/pump/${metal}-base.webp`} alt="" aria-hidden="true" width="400" height="520"/>
          <img className="phead" key={'h' + shots} src={`/img/pump/${metal}-head.webp`} alt="" aria-hidden="true" width="400" height="520"/>
          {open && <Spray key={shots}/>}
        </span>
        <button className="press" onClick={spray} aria-label={'Press the sprayer to see the notes of ' + p.name}/>
      </div>
      {!open && <button className="hint" onClick={spray}>Press the sprayer<i aria-hidden="true">↙</i></button>}
      {open && <ul className="bubbles" aria-label="Fragrance notes">{notes.map((n, i) => <li key={n} style={{ left: SPOTS[i][0] + '%', top: `max(${SPOTS[i][1]}%, 56px)`, '--t': 200 + i * 260 + 'ms' }}><i aria-hidden="true"><img src={photo(n)} alt="" width="180" height="180"/></i><span>{n}</span></li>)}</ul>}
      {open && <button className="shut" onClick={() => setShots(0)}>✕ Close notes</button>}
    </div>)
}
