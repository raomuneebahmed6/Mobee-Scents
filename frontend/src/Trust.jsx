import { S } from './site.js'
import { TIERS, tierOf } from './tiers.js'
// Why a first-time buyer can trust us: what is in the bottle and how an order works. Only true, checkable points.
export default function Trust({ p }) {
  const t = S.trust, mixes = p ? [tierOf(p)] : Object.values(TIERS)
  return (<section className="wrap trust">
    <div className="mixes">{mixes.map(m => <div className="tmix" key={m.name}><b>{m[50][0]} ml</b><span>{t.oilLabel}</span><i>+</i><b>{m[50][1]} ml</b><span>{t.solutionLabel}</span><em>in every 50 ml {m.name} bottle</em></div>)}</div>
    <div className="tpoints">{t.points.map(([h, d]) => <article key={h}><h3>{h}</h3><p>{d}</p></article>)}</div></section>)
}
