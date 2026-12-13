import Banner from '../Banner.jsx'
import { useEffect, useState } from 'react'
import { getProducts, waLink } from '../api.js'
import { useSEO } from '../seo.js'

// "Make your own perfume": the choices are sent to the owner on WhatsApp, who confirms the price.
const NOTES = {
  Top: ['bergamot', 'lemon', 'mandarin', 'grapefruit', 'pineapple', 'green-apple', 'blackcurrant', 'raspberry', 'peach', 'pear', 'mint', 'saffron', 'pepper', 'cardamom'],
  Heart: ['rose', 'jasmine', 'lavender', 'iris', 'violet', 'geranium', 'peony', 'gardenia', 'orange-blossom', 'tuberose', 'cinnamon', 'nutmeg', 'coffee', 'marine'],
  Base: ['oud', 'amber', 'musk', 'vanilla', 'tonka', 'sandalwood', 'cedarwood', 'vetiver', 'patchouli', 'leather', 'tobacco', 'oakmoss', 'incense', 'brown-sugar'],
}
const label = n => n.replace(/-/g, ' ').replace(/^./, c => c.toUpperCase())
const STRENGTH = [[15, 'Eau de Toilette', 'light, for daytime'], [22, 'Eau de Parfum', 'our usual strength'], [30, 'Extrait', 'rich and long lasting']]

export default function Custom() {
  const [ps, setPs] = useState([]), [size, setSize] = useState(50), [oil, setOil] = useState(22), [brand, setBrand] = useState(''), [other, setOther] = useState(''),
    [notes, setNotes] = useState({ Top: [], Heart: [], Base: [] }), [who, setWho] = useState('Men'), [name, setName] = useState(''), [wish, setWish] = useState('')
  useEffect(() => { getProducts().then(setPs) }, [])
  useSEO('Make Your Own Perfume in Pakistan | Mobee Scents', 'Build a custom perfume: choose the bottle size, oil strength, notes and the scent you like, then send it to us on WhatsApp.')
  const toggle = (row, n) => setNotes(s => ({ ...s, [row]: s[row].includes(n) ? s[row].filter(x => x !== n) : s[row].length < 3 ? [...s[row], n] : s[row] }))
  const oilMl = Math.round(size * oil / 10) / 10, rest = Math.round((size - oilMl) * 10) / 10
  const inspired = brand === 'other' ? other : brand
  const rows = [['Bottle', size + ' ml'], ['Strength', `${oil}%: ${oilMl} ml perfume oil, ${rest} ml solution`], ['For', who], ['Inspired by', inspired || 'My own mix'],
    ...Object.entries(notes).map(([r, v]) => [r + ' notes', v.map(label).join(', ') || 'You choose']), ['Name on bottle', name || 'None'], ['Other wishes', wish || 'None']]
  const message = 'Hi Mobee Scents, I want a custom perfume (I will pay in advance).\n' + rows.map(([a, b]) => `${a}: ${b}`).join('\n')
  return (<div className="custom">
    <Banner name="blendart" title="Make your own perfume" text="Choose what goes in it. We will confirm the price and time on WhatsApp before we make it."/>
    <section className="wrap cgrid">
      <div className="csteps">
        <fieldset><legend>Bottle size</legend><div className="chipset">{[30, 50, 100].map(s => <button type="button" key={s} className={size === s ? 'on' : ''} aria-pressed={size === s} onClick={() => setSize(s)}>{s} ml</button>)}</div></fieldset>
        <fieldset><legend>Strength: how much perfume oil</legend>
          <div className="chipset">{STRENGTH.map(([v, t, d]) => <button type="button" key={v} className={oil === v ? 'on' : ''} aria-pressed={oil === v} onClick={() => setOil(v)}><b>{t}</b><small>{d}</small></button>)}</div>
          <input type="range" min="10" max="35" value={oil} onChange={e => setOil(+e.target.value)} aria-label="Perfume oil percentage"/>
          <p className="mix"><b>{oilMl} ml</b> oil and <b>{rest} ml</b> solution ({oil}% oil)</p></fieldset>
        <fieldset><legend>Who is it for?</legend><div className="chipset">{['Men', 'Women', 'Unisex'].map(w => <button type="button" key={w} className={who === w ? 'on' : ''} aria-pressed={who === w} onClick={() => setWho(w)}>{w}</button>)}</div></fieldset>
        <fieldset><legend>A scent you already like</legend>
          <select value={brand} onChange={e => setBrand(e.target.value)} aria-label="Inspired by"><option value="">No, make my own mix</option>{ps.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}<option value="other">Another brand or perfume…</option></select>
          {brand === 'other' && <input value={other} onChange={e => setOther(e.target.value)} maxLength="60" placeholder="Write the brand and perfume name" aria-label="Brand and perfume name"/>}</fieldset>
        {Object.entries(NOTES).map(([row, all]) => <fieldset key={row}><legend>{row} notes <small>pick up to 3</small></legend>
          <div className="notepick">{all.map(n => <button type="button" key={n} className={notes[row].includes(n) ? 'on' : ''} aria-pressed={notes[row].includes(n)} onClick={() => toggle(row, n)}><img src={`/img/notes/${n}.webp`} alt="" loading="lazy"/>{label(n)}</button>)}</div></fieldset>)}
        <fieldset><legend>Finishing touches</legend>
          <input value={name} onChange={e => setName(e.target.value)} maxLength="30" placeholder="Name to print on the bottle (optional)" aria-label="Name on bottle"/>
          <textarea value={wish} onChange={e => setWish(e.target.value)} maxLength="300" rows="3" placeholder="Anything else? Gift box, a stronger sillage, a special occasion…" aria-label="Other wishes"/></fieldset>
      </div>
      <aside className="csum"><h2>Your perfume</h2><dl>{rows.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        <a className="btn wa-btn" href={waLink(message)} target="_blank" rel="noreferrer">Send on WhatsApp</a><small>Custom perfumes are made after advance payment.</small></aside>
    </section>
  </div>)
}
