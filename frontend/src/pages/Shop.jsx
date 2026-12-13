import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../api.js'
import { Card } from '../components.jsx'
const FAM = ['All', 'Fresh', 'Woody', 'Oriental', 'Musk'], GEN = ['All', 'Men', 'Unisex']
export default function Shop() {
  const [q] = useSearchParams(), [ps, setPs] = useState([]), [fam, setFam] = useState(q.get('f') || 'All'), [gen, setGen] = useState('All'), [sort, setSort] = useState('')
  useEffect(() => { getProducts().then(setPs) }, []); useEffect(() => { setFam(q.get('f') || 'All') }, [q])
  const list = useMemo(() => {
    let l = ps.filter(p => (fam === 'All' || p.family === fam) && (gen === 'All' || p.gender === gen))
    if (sort) l = [...l].sort((a, b) => sort === 'lo' ? a.price30 - b.price30 : b.price30 - a.price30); return l
  }, [ps, fam, gen, sort])
  const Pills = ({ o, v, s }) => <div className="pills">{o.map(x => <button key={x} className={x === v ? 'on' : ''} onClick={() => s(x)}>{x}</button>)}</div>
  return (<section className="wrap"><div className="head"><h2>The <em>collection</em></h2><span className="cnt">{list.length} fragrances</span></div>
    <div className="filters"><Pills o={FAM} v={fam} s={setFam}/><Pills o={GEN} v={gen} s={setGen}/>
      <select value={sort} onChange={e => setSort(e.target.value)}><option value="">Featured</option><option value="lo">Price ↑</option><option value="hi">Price ↓</option></select></div>
    <div className="grid">{list.map((p, i) => <Card key={p.id} p={p} i={i}/>)}</div>{!list.length && <p>No fragrances match these filters.</p>}</section>)
}
