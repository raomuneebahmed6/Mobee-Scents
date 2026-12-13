import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../api.js'
import { Card } from '../components.jsx'
import Banner from '../Banner.jsx'
import { useSEO, useReveal } from '../seo.js'
import { COLLECTIONS } from '../collections.js'
import { Link } from 'react-router-dom'
const FAM = ['All', 'Fresh', 'Woody', 'Oriental', 'Musk'], GEN = ['All', 'Men', 'Women', 'Unisex']
export default function Shop() {
  const [q] = useSearchParams(), [ps, setPs] = useState([]), [fam, setFam] = useState(q.get('f') || 'All'), [gen, setGen] = useState('All'), [sort, setSort] = useState('')
  useEffect(() => { getProducts().then(setPs) }, []); useEffect(() => { setFam(q.get('f') || 'All') }, [q])
  const list = useMemo(() => {
    let l = ps.filter(p => (fam === 'All' || p.family === fam) && (gen === 'All' || p.gender === gen))
    if (sort) l = [...l].sort((a, b) => sort === 'lo' ? a.price30 - b.price30 : b.price30 - a.price30); return l
  }, [ps, fam, gen, sort])
  useReveal(list.map(p => p.id).join())
  useSEO(`${fam === 'All' ? 'Buy Perfumes Online in Pakistan' : fam + ' Perfumes in Pakistan'} | Mobee Scents`, `Shop ${fam === 'All' ? '' : fam.toLowerCase() + ' '}long-lasting EDP perfumes in 30 ml and 50 ml. Cash on delivery across Pakistan.`)
  const Pills = ({ o, v, s }) => <div className="pills">{o.map(x => <button key={x} className={x === v ? 'on' : ''} onClick={() => s(x)}>{x}</button>)}</div>
  return (<><section className="wrap"><Banner name="shop" title={fam === 'All' ? 'All perfumes' : fam + ' perfumes'} text="Long lasting Eau de Parfum from Lahore. Cash on delivery across Pakistan." to="/testers" cta="Try a tester first"/><div className="head"><h2>Pick your scent</h2><span className="mono">{list.length} items</span></div>
    <div className="filters"><Pills o={FAM} v={fam} s={setFam}/><Pills o={GEN} v={gen} s={setGen}/>
      <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}><option value="">Sort: Featured</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></div>
    <div className="grid">{list.map((p, i) => <Card key={p.id} p={p} i={i}/>)}</div>{!list.length && <p>No perfumes match these filters.</p>}</section>
    <section className="wrap seo"><h2>Buy impression perfumes online in Pakistan</h2><p>Mobee Scents is a Lahore-based fragrance brand making impressions: affordable perfumes inspired by popular designer and niche scents. Choose fresh, woody, oriental or musk in 5 ml, 10 ml, 30 ml and 50 ml. Every order ships with cash on delivery, and orders above Rs. 3,500 get free shipping.</p><div className="needg" style={{ marginTop: 24 }}>{COLLECTIONS.map(c => <Link key={c.slug} to={'/collection/' + c.slug}>{c.name}<i>→</i></Link>)}</div></section></>)
}
