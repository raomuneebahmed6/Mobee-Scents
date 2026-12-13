import { useEffect, useMemo, useState } from 'react'
import { getProducts } from '../api.js'
import { Card } from '../components.jsx'
const FAM = ['All', 'Woody', 'Floral', 'Oriental', 'Fresh', 'Musk'], GEN = ['All', 'Men', 'Women', 'Unisex']
export default function Shop() {
  const [ps, setPs] = useState([]), [fam, setFam] = useState('All'), [gen, setGen] = useState('All'), [sort, setSort] = useState('')
  useEffect(() => { getProducts().then(setPs) }, [])
  const list = useMemo(() => {
    let l = ps.filter(p => (fam === 'All' || p.family === fam) && (gen === 'All' || p.gender === gen))
    if (sort) l = [...l].sort((a, b) => sort === 'lo' ? a.price - b.price : b.price - a.price); return l
  }, [ps, fam, gen, sort])
  const Pills = ({ opts, val, set }) => <div className="pills">{opts.map(o => <button key={o} className={o === val ? 'on' : ''} onClick={() => set(o)}>{o}</button>)}</div>
  return (<section className="wrap"><h2>Shop all</h2>
    <div className="filters"><Pills opts={FAM} val={fam} set={setFam}/><Pills opts={GEN} val={gen} set={setGen}/>
      <select value={sort} onChange={e => setSort(e.target.value)}><option value="">Sort: Featured</option><option value="lo">Price: Low to high</option><option value="hi">Price: High to low</option></select></div>
    <div className="grid">{list.map(p => <Card key={p.id} p={p}/>)}</div>{!list.length && <p>No perfumes match.</p>}</section>)
}
