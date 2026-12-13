// Line icons for the "how it is made" and "three steps" sections.
const P = {
  notes: <><path d="M12 21c-5-2-7-6-7-11 4 0 7 2 7 6 0-4 3-6 7-6 0 5-2 9-7 11z"/><path d="M12 16V8M12 8a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 0a3 3 0 1 0 3-3 3 3 0 0 0-3 3z"/></>,
  blend: <><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></>,
  fill: <><path d="M10 2h4v3h-4zM9 5h6v3H9z"/><rect x="6" y="8" width="12" height="13" rx="3"/><path d="M9 13h6v4H9z"/></>,
  check: <><path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/><path d="M7.5 5.5l9 5"/></>,
  pick: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4M8.5 11l2 2 3.5-4"/></>,
  order: <><path d="M6 8h12l1 13H5z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></>,
  cod: <><path d="M2 6h11v10H2zM13 9h5l4 4v3h-9"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></>,
}
export default function Icon({ name }) {
  return <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>
}
