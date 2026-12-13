import { S } from '../site.js'
import { useState } from 'react'
import { useSEO, useReveal } from '../seo.js'
import { waLink } from '../api.js'
import Banner from '../Banner.jsx'
import Social from '../Social.jsx'
import { CONTACT_SEO } from '../about.js'


// card icons, one per card type
const CI = {
  whatsapp: <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3zM9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2.2-1-1 1c-1.2-.4-2.3-1.5-2.7-2.7l1-1-1-2.2z"/>,
  call: <path d="M5 4h3.5l1.8 4.5L8 10a11 11 0 0 0 6 6l1.5-2.3L20 15.500V19a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>,
  second: <><rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M10.500 18.500h3"/></>,
  visit: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.500"/></>,
}
const Ci = ({ n }) => <svg className="ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{CI[n]}</svg>

export default function Contact() {
  useSEO(CONTACT_SEO.title, CONTACT_SEO.desc, null, '/contact'); useReveal('contact')
  const [f, setF] = useState({ name: '', city: '', text: '' })
  const g = S.general, c = S.contact, tel = n => 'tel:' + n.replace(/[^+0-9]/g, '')
  const WAYS = [['WhatsApp', g.phone, waLink('Hi Mobee Scents, I have a question.'), 'Quickest way to reach us'], ['Call us', g.phone, tel(g.phone), 'Orders and delivery'], ['Second number', g.phone2, tel(g.phone2), 'If the first is busy']].filter(w => w[1])
  const set = k => e => setF({ ...f, [k]: e.target.value })
  // no mail server needed: the message opens in the customer's WhatsApp, ready to send
  const send = e => { e.preventDefault(); window.open(waLink(`Hi Mobee Scents, my name is ${f.name}${f.city && ' from ' + f.city}.\n${f.text}`), '_blank', 'noopener') }
  return (<>
    <section className="wrap"><Banner name="contact" title={c.bannerTitle} text={c.bannerText}/></section>
    <section className="wrap cgrid">
      <div className="cways">{WAYS.map(([t, v, href, note]) => <a key={t} className={'cway rv c-' + t.split(' ')[0].toLowerCase()} href={href} target={href.startsWith('tel') ? undefined : '_blank'} rel="noreferrer"><Ci n={t.split(' ')[0].toLowerCase()}/><small>{t}</small><b>{v}</b><span>{note}</span></a>)}
        <div className="cway rv c-visit"><Ci n="visit"/><small>Where we are</small><b>{g.address.replace(/, Pakistan$/, '')}</b><span>{c.visitNote}</span></div>
        <div className="cfollow"><h2>{c.followTitle}</h2><Social names/></div></div>
      <form className="cform rv" onSubmit={send}><h2>{c.formTitle}</h2>
        <label>Your name<input required maxLength="40" value={f.name} onChange={set('name')} autoComplete="name"/></label>
        <label>City<input maxLength="40" value={f.city} onChange={set('city')} autoComplete="address-level2"/></label>
        <label>Message<textarea required rows="5" maxLength="600" value={f.text} onChange={set('text')}/></label>
        <button className="btn">Send on WhatsApp</button></form>
    </section>
  </>)
}
