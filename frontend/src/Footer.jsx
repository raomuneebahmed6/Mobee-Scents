import { Link } from 'react-router-dom'
import Social from './Social.jsx'
import { POLICIES } from './policies.js'
import { waLink } from './api.js'

const I = ({ d }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>
const D = {
  truck: 'M3 6h11v10H3zM14 9h4l3 3v4h-7M7 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM17 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z',
  wallet: 'M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12M16 13h.01',
  back: 'M9 8H4V3M4.5 8a8 8 0 1 1-.3 7',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 21l1.7-5A8 8 0 1 1 21 12z',
  pin: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  phone: 'M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
}
const PERKS = [['truck', 'Delivery all over Pakistan', 'Dispatched in 24 to 48 hours', '/shipping'],
  ['wallet', 'Easypaisa or JazzCash', 'Orders are paid in advance', '/shipping'],
  ['back', '7 day returns', 'On unopened bottles', '/returns'],
  ['chat', 'Questions?', 'A person replies on WhatsApp', '/contact']]
const SHOP = [['/shop', 'All perfumes'], ['/reserve', 'Reserve'], ['/testers', 'Testers'], ['/gifts', 'Gift boxes'], ['/custom', 'Customize'], ['/finder', 'Find your scent']]

export default function Footer({ g, collections, logo }) {
  const help = [['/track', 'Track order'], ['/contact', 'Contact'], ['/about', 'About'], ['/blog', 'Blog'], ...POLICIES.map(p => ['/' + p.slug, p.name])]
  const col = (title, list) => <nav className="fcol" aria-label={title}><h4>{title}</h4>{list.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav>
  return (<footer className="sfoot">
    <div className="fperks">{PERKS.map(([i, t, s, to]) => <Link key={t} to={to}><i><I d={D[i]}/></i><span><b>{t}</b>{s}</span></Link>)}</div>
    <div className="fmain">
      <div className="fbig">{logo}<p>{g.footer}</p><Social/></div>
      {col('Shop', SHOP)}
      {col('Collections', collections.map(c => ['/collection/' + c.slug, c.name]))}
      {col('Help', help)}
      <div className="fcol fcontact"><h4>Contact us</h4>
        <span><I d={D.pin}/>{g.address}</span>
        {[g.phone, g.phone2].filter(Boolean).map(n => <a key={n} href={'tel:' + n.replace(/[^+0-9]/g, '')}><I d={D.phone}/>{n}</a>)}
        <a href={'mailto:' + g.email}><I d={D.mail}/>{g.email}</a>
        <a className="fwa" href={waLink('Hi Mobee Scents, I have a question.')} target="_blank" rel="noreferrer"><I d={D.chat}/>Chat on WhatsApp</a>
      </div>
    </div>
    <div className="fbottom"><p>{g.disclaimer}</p><span>© {new Date().getFullYear()} Mobee Scents, Lahore</span></div>
  </footer>)
}
