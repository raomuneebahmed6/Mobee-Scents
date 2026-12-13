import PHOTOS from './notePhotos.json'

// Top, heart and base notes with their ingredient photos (product page and Mobee Reserve).
const photo = n => { const hit = PHOTOS.find(([k]) => new RegExp(k, 'i').test(n)); return `/img/notes/${hit ? hit[1] : 'musk'}.webp` }
export default function NoteRows({ p, max = 8 }) {
  return <dl className="nrows">{[['Top', p.top], ['Heart', p.heart], ['Base', p.base]].filter(([, v]) => v.length).map(([t, notes]) =>
    <div key={t}><dt>{t}</dt><dd>{notes.slice(0, max).map(n => <span key={n}><img src={photo(n)} alt="" width="180" height="180" loading="lazy"/>{n}</span>)}</dd></div>)}</dl>
}
