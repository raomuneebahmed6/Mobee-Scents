// Collections menu icons, one per collection.
const P = {
  'perfumes-for-men': <><circle cx="10" cy="14" r="5"/><path d="M14 10l6-6M15 4h5v5"/></>,
  'perfumes-for-women': <><circle cx="12" cy="8" r="5"/><path d="M12 13v8M9 18h6"/></>,
  'office-perfumes': <><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V5h6v3M3 13h18"/></>,
  'summer-perfumes': <><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></>,
  'winter-perfumes': <><path d="M12 2v20M3.5 7l17 10M20.5 7l-17 10M9 3l3 3 3-3M9 21l3-3 3 3"/></>,
  'strong-long-lasting-perfumes': <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></>,
  'unisex-perfumes': <><circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/></>,
  'mobee-luxury': <path d="M3 18h18M4 18L3 7l5 4 4-7 4 7 5-4-1 11"/>,
  'mobee-premium': <path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>,
  'mobee-classic': <path d="M9 3h6v3H9zM8 6h8l1 4v11H7V10z"/>,
  'oud-perfumes': <path d="M12 3c4 5 6 7.5 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11zM12 11v6"/>,
  'perfumes-under-3000': <><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></>,
}
export default function MenuIcon({ slug }) {
  return <i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{P[slug]}</svg></i>
}
