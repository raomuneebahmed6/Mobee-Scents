import { useState } from 'react'
import { useSEO, useReveal } from '../seo.js'
import { waLink } from '../api.js'
import Banner from '../Banner.jsx'
import { CONTACT_SEO } from '../about.js'

const WAYS = [
  ['WhatsApp', '+92 300 6622266', waLink('Hi Mobee Scents, I have a question.'), 'Quickest way to reach us'],
  ['Call us', '+92 300 6622266', 'tel:+923006622266', 'Orders and delivery'],
  ['Second number', '+92 333 1322717', 'tel:+923331322717', 'If the first is busy'],
  ['Instagram', '@mobeescents', 'https://www.instagram.com/mobeescents/', 'New scents and offers'],
  ['Facebook', 'Mobee Scents', 'https://www.facebook.com/profile.php?id=61593584866396', 'Follow our page'],
]

export default function Contact() {
  useSEO(CONTACT_SEO.title, CONTACT_SEO.desc, null, '/contact'); useReveal('contact')
  const [f, setF] = useState({ name: '', city: '', text: '' })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  // no mail server needed: the message opens in the customer's WhatsApp, ready to send
  const send = e => { e.preventDefault(); window.open(waLink(`Hi Mobee Scents, my name is ${f.name}${f.city && ' from ' + f.city}.\n${f.text}`), '_blank', 'noopener') }
  return (<>
    <section className="wrap"><Banner name="contact" title="Contact us" text="Questions about a scent, an order or a return? Write to us and a person will answer."/></section>
    <section className="wrap cgrid">
      <div className="cways">{WAYS.map(([t, v, href, note]) => <a key={t} className={'cway rv c-' + t.split(' ')[0].toLowerCase()} href={href} target={href.startsWith('tel') ? undefined : '_blank'} rel="noreferrer"><small>{t}</small><b>{v}</b><span>{note}</span></a>)}
        <div className="cway rv c-visit"><small>Where we are</small><b>Gulberg III, Lahore</b><span>Cash on delivery all over Pakistan</span></div></div>
      <form className="cform rv" onSubmit={send}><h2>Send a message</h2>
        <label>Your name<input required maxLength="40" value={f.name} onChange={set('name')} autoComplete="name"/></label>
        <label>City<input maxLength="40" value={f.city} onChange={set('city')} autoComplete="address-level2"/></label>
        <label>Message<textarea required rows="5" maxLength="600" value={f.text} onChange={set('text')}/></label>
        <button className="btn">Send on WhatsApp</button></form>
    </section>
  </>)
}
