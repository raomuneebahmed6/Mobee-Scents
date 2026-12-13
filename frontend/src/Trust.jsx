import { S } from './site.js'
// Why a first-time buyer can trust us: what is in the bottle and how an order works. Only true, checkable points.
export default function Trust() {
  const t = S.trust
  return (<section className="wrap trust">
    <div className="tmix"><b>{t.oil}</b><span>{t.oilLabel}</span><i>+</i><b>{t.solution}</b><span>{t.solutionLabel}</span><em>{t.caption}</em></div>
    <div className="tpoints">{t.points.map(([h, d]) => <article key={h}><h3>{h}</h3><p>{d}</p></article>)}</div></section>)
}
