import { useEffect, useState } from 'react'

// Press the sprayer: the cap lifts off, the bottle mists and the notes float out around it.
// note name -> ingredient photo in /img/notes (first match wins)
const PHOTOS = [['lemon|citron|zest', 'lemon'], ['bergamot', 'bergamot'], ['orange blossom|neroli', 'orange-blossom'], ['mandarin|orange', 'mandarin'], ['grapefruit', 'grapefruit'], ['pineapple', 'pineapple'],
  ['green apple|^apple', 'green-apple'], ['apple', 'red-apple'], ['currant|cassis', 'blackcurrant'], ['raspberry', 'raspberry'], ['pear blossom|^pear', 'pear'], ['mint', 'mint'], ['rosemary', 'rosemary'], ['basil', 'basil'],
  ['thyme', 'thyme'], ['clary|sage', 'clary-sage'], ['coriander|carrot', 'coriander'], ['lavender', 'lavender'], ['violet', 'violet'], ['iris|orris', 'iris'], ['geranium', 'geranium'], ['rose$|rose ', 'rose'],
  ['jasmine', 'jasmine'], ['gardenia', 'gardenia'], ['freesia', 'freesia'], ['lily', 'lily-of-the-valley'], ['tuberose', 'tuberose'], ['ylang', 'ylang-ylang'], ['saffron', 'saffron'], ['cardamom', 'cardamom'],
  ['cinnamon|spice', 'cinnamon'], ['nutmeg', 'nutmeg'], ['anise', 'star-anise'], ['pepper|pimento', 'pepper'], ['vanilla', 'vanilla'], ['tonka', 'tonka'], ['sugar|caramel', 'brown-sugar'], ['coffee', 'coffee'],
  ['tobacco', 'tobacco'], ['leather|suede', 'leather'], ['oud(?!h)|agar', 'oud'], ['sandal', 'sandalwood'], ['vetiver', 'vetiver'], ['patchouli', 'patchouli'], ['moss', 'oakmoss'],
  ['amber(?!ette)|ambrox|labdanum|benzoin', 'amber'], ['musk|cashmeran|aldehyde|ambrette', 'musk'], ['incense|olibanum|smoke', 'incense'], ['marine|aqua', 'marine'], ['wood|cedar|birch|papyrus|cypress', 'cedarwood']]
const photo = n => { const hit = PHOTOS.find(([k]) => new RegExp(k, 'i').test(n)); return `/img/notes/${hit ? hit[1] : 'musk'}.webp` }
// scattered around and over the bottle, in the order the mist reaches them
const SPOTS = [[18, 17], [40, 9], [68, 20], [86, 10], [24, 41], [82, 49], [11, 65], [34, 57], [67, 71], [36, 81], [87, 84], [55, 37], [13, 87], [90, 29], [63, 89]]
const MIST = Array.from({ length: 46 }, (_, i) => ({ '--dx': (((i * 37) % 101) - 50) * 3.6 + 'px', '--dy': -30 - ((i * 53) % 150) + 'px', '--s': 3 + (i % 5) * 2 + 'px', animationDelay: (i % 9) * 35 + 'ms' }))

export default function Sprayer({ p, size }) {
  const [shots, setShots] = useState(0), open = shots > 0
  useEffect(() => setShots(0), [p.id])
  const src = p.img.replace('.webp', size === 30 ? '-30ml-cut.webp' : '-cut.webp')
  const notes = [...new Set([...p.top, ...p.heart, ...p.base])].slice(0, SPOTS.length)
  const spray = () => setShots(s => s + 1)
  return (
    <div className={'spr' + (open ? ' on' : '')} style={{ backgroundImage: `url(/img/banners/stage-${p.family.toLowerCase()}.webp)` }}>
      <div className={'flask s' + size}>
        <img className="body" src={src} alt={`${p.name} impression perfume, ${size} ml bottle`} fetchPriority="high"/>
        <img className="cap" src={src} alt="" aria-hidden="true"/>
        <span className="nozzle" aria-hidden="true"><i/></span>
        <button className="press" onClick={spray} aria-label={'Press the sprayer to see the notes of ' + p.name}/>
        {open && <span className="mist" key={shots} aria-hidden="true">{MIST.map((s, i) => <i key={i} style={s}/>)}</span>}
      </div>
      {!open && <button className="hint" onClick={spray}>Press the sprayer<i aria-hidden="true">↙</i></button>}
      {open && <ul className="bubbles" aria-label="Fragrance notes">{notes.map((n, i) => <li key={n} style={{ left: SPOTS[i][0] + '%', top: `max(${SPOTS[i][1]}%, 56px)`, '--t': 200 + i * 260 + 'ms' }}><i aria-hidden="true"><img src={photo(n)} alt="" width="180" height="180"/></i><span>{n}</span></li>)}</ul>}
      {open && <button className="shut" onClick={() => setShots(0)}>✕ Close notes</button>}
    </div>)
}
