import Banner from '../Banner.jsx'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, waLink, inr } from '../api.js'
import { Card } from '../components.jsx'
import { useCart } from '../cart.jsx'
import { useSEO } from '../seo.js'

// Scent finder: four questions, then the three perfumes whose notes fit the answers best.
const SMELLS = {
  fresh: /bergamot|lemon|citron|mandarin|grapefruit|marine|mint|lavender|rosemary|basil|neroli|aldehyde/i,
  sweet: /vanilla|tonka|sugar|coffee|cinnamon|amber|benzoin/i,
  woody: /oud|wood|leather|suede|tobacco|vetiver|patchouli|moss|incense|birch|cypress|papyrus|olibanum/i,
  floral: /rose|jasmine|peony|gardenia|iris|orris|violet|freesia|lily|tuberose|ylang|blossom|geranium/i,
  fruity: /apple|pineapple|blackcurrant|cassis|raspberry|peach|pear|apricot/i,
}
const HEAVY = /oud|leather|suede|tobacco|amber|vanilla|tonka|incense|patchouli|coffee|labdanum/i
const QUESTIONS = [
  ['who', 'Who is it for?', [['Men', 'Him', ['leather', 'cedarwood']], ['Women', 'Her', ['rose', 'peony']], ['any', 'Either', ['bergamot', 'musk']]]],
  ['when', 'When will you wear it most?', [['day', 'Office and every day', ['lemon', 'lavender']], ['night', 'Evenings and dinners', ['amber', 'tonka']], ['event', 'Weddings and events', ['oud', 'saffron']]]],
  ['season', 'Which season is it for?', [['summer', 'Summer', ['marine', 'mint']], ['winter', 'Winter', ['amber', 'oud']], ['all', 'All year round', ['bergamot', 'musk']]]],
  ['smell', 'Which smell pulls you in?', [['fresh', 'Fresh and clean', ['bergamot', 'marine']], ['sweet', 'Sweet and warm', ['vanilla', 'brown-sugar']], ['woody', 'Woods and leather', ['sandalwood', 'leather']], ['floral', 'Flowers', ['rose', 'jasmine']], ['fruity', 'Fruit', ['pineapple', 'raspberry']]]],
  ['power', 'How strong should it be?', [['soft', 'Soft, close to the skin', ['musk']], ['medium', 'Noticed when you walk past', ['cardamom']], ['strong', 'Fills the room', ['oud', 'incense']]]],
]
const WANT = { day: ['fresh', 'floral'], night: ['sweet', 'woody'], event: ['woody', 'sweet', 'floral'] }

const notesOf = p => [...p.top, ...p.heart, ...p.base]
const match = (p, kind) => notesOf(p).filter(n => SMELLS[kind].test(n))
function pick(products, a) {
  return products.filter(p => a.who === 'any' || p.gender === a.who || p.gender === 'Unisex').map(p => {
    const all = notesOf(p), share = kind => match(p, kind).length / (all.length || 1)
    const heavy = all.filter(n => HEAVY.test(n)).length / (all.length || 1)
    let score = share(a.smell) * 10 + Math.min(match(p, a.smell).length, 4)
    score += WANT[a.when].reduce((s, k) => s + share(k) * 3, 0)
    score += a.power === 'soft' ? -heavy * 4 : a.power === 'strong' ? heavy * 4 : -Math.abs(heavy - .25) * 3
    if (a.when === 'day') score -= heavy * 2
    if (a.season === 'summer') score += share('fresh') * 4 + share('fruity') * 2 - heavy * 5
    if (a.season === 'winter') score += heavy * 4 + share('sweet') * 3 + share('woody') * 3
    if (p.gender === a.who) score += .8
    return [score, p]
  }).sort((x, y) => y[0] - x[0]).slice(0, 3).map(x => x[1])
}

export default function Finder() {
  const [ps, setPs] = useState([]), [answers, setAnswers] = useState({}), [step, setStep] = useState(0), { add, px } = useCart()
  useEffect(() => { getProducts().then(setPs) }, [])
  useSEO('Perfume Finder Quiz: Find Your Scent in Pakistan | Mobee Scents', 'Answer five quick questions and get three Mobee perfumes that suit you, with testers from Rs. 350.')
  const done = step >= QUESTIONS.length, results = done ? pick(ps, answers) : []
  const [key, question, options] = QUESTIONS[Math.min(step, QUESTIONS.length - 1)]
  const choose = v => { setAnswers({ ...answers, [key]: v }); setStep(step + 1) }
  const total = results.reduce((s, p) => s + px(p.t5), 0)
  return (<div className={'finder' + (done ? ' done' : '')}>
    <div className="banwrap"><Banner name="quizart" title="Find your scent" text="Answer five quick questions and we will suggest a perfume."/></div>
    <section className="wrap">
      <div className="fbar" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow={Math.min(step, 5)}>{QUESTIONS.map((q, i) => <i key={q[0]} className={i < step ? 'on' : ''}/>)}</div>
      {!done ? <div className="fq1" key={step}>
        <h2>{question}</h2>
        <div className="fopts">{options.map(([v, label, pics]) => <button key={v} className={answers[key] === v ? 'on' : ''} onClick={() => choose(v)}>
          <span aria-hidden="true">{pics.map(n => <img key={n} src={`/img/notes/${n}.webp`} alt=""/>)}</span>{label}</button>)}</div>
        {step > 0 && <button className="fback" onClick={() => setStep(step - 1)}>‹ Back</button>}
      </div> : <div className="fq1" key="res">
        <h2>Your three perfumes</h2>
        <div className="fres">{results.map((p, i) => <div key={p.id}>
          <Card p={p} i={i}/>
          <p className="fwhy">{i === 0 ? 'Best match. ' : ''}You will smell {(match(p, answers.smell).length ? match(p, answers.smell) : notesOf(p)).slice(0, 3).join(', ').toLowerCase()}.</p></div>)}</div>
        <div className="fact">
          <button className="btn" onClick={() => results.forEach(p => add(p, 5, p.t5))}>Try all three as 5 ml testers, {inr(total)}</button>
          <a className="btn wa-btn" href={waLink(`Hi Mobee Scents, your finder suggested ${results.map(p => p.name).join(', ')}. Which one should I choose?`)} target="_blank" rel="noreferrer">Ask us on WhatsApp</a>
          <button className="btn alt" onClick={() => { setStep(0); setAnswers({}) }}>Start again</button>
        </div>
        <p className="center"><Link to="/shop">Or see every perfume</Link></p>
      </div>}
    </section>
  </div>)
}
