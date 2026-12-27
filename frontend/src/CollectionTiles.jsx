import { Link } from 'react-router-dom'
import { SHOWN } from './collections.js'
import { COLLECTION_BANNER } from './Banner.jsx'

// Collection links as photo cards: our bottles, one icon per mood, the picture moves on hover.
const ICON = {
  men: <path d="M9 3h6l-1.5 3L16 17l-4 4-4-4 2.500-11z"/>,
  women: <><circle cx="12" cy="12" r="2.5"/><path d="M12 9.500C9 7 9.500 3 12 3s3 4 0 6.500zm2.500 2.500C17 9 21 9.500 21 12s-4 3-6.500 0zM12 14.500c3 2.500 2.500 6.500 0 6.500s-3-4 0-6.500zM9.500 12C7 15 3 14.500 3 12s4-3 6.500 0z"/></>,
  office: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/></>,
  summer: <><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></>,
  winter: <path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10M9 3.500l3 2.500 3-2.500M9 20.500l3-2.500 3 2.500"/>,
  strong: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/></>,
  unisex: <><circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></>,
  oud: <path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11zM12 11v6"/>,
  luxury: <path d="M3 18h18M4 18L3 7l5 4 4-7 4 7 5-4-1 11"/>,
  premium: <path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>,
  classic: <path d="M9 3h6v3H9zM8 6h8l1 4v11H7V10z"/>,
  value: <><path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.500" cy="7.500" r="1.500"/></>,
}
export default function CollectionTiles({ skip }) {
  return (<div className="ctiles">{SHOWN.filter(c => c.slug !== skip).map(c => { const k = COLLECTION_BANNER[c.slug], icon = c.slug === 'mobee-premium' ? 'luxury' : c.slug === 'mobee-luxury' ? 'premium' : c.slug === 'mobee-classic' ? 'classic' : k; return (
    <Link key={c.slug} to={'/collection/' + c.slug}>
      <img src={`/img/banners/${k}-m.webp?v=7`} alt="" width="976" height="700" loading="lazy"/>
      <i><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[icon]}</svg></i>
      <span><b>{c.name}</b><em>Shop now</em></span></Link>) })}</div>)
}
