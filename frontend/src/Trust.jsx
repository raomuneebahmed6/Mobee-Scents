// Why a first-time buyer can trust us: what is in the bottle and how an order works. Only true, checkable points.
const POINTS = [
  ['Half of it is perfume oil', 'Our 50 ml bottle holds 25 ml pure perfume oil and 25 ml solution, for a stronger trail and long wear.'],
  ['Every payment has an order number', 'You order here first, then send the number on WhatsApp. Payment details come from our own numbers only.'],
  ['Test before the big bottle', '5 ml testers from Rs. 350. Wear it for a day, then decide.'],
  ['Quick dispatch, 7 day returns', 'Packed in 24 to 48 hours after payment. Unopened bottles can come back within 7 days.'],
]
export default function Trust() {
  return (<section className="wrap trust">
    <div className="tmix"><b>25 ml</b><span>pure perfume oil</span><i>+</i><b>25 ml</b><span>solution</span><em>in every 50 ml bottle</em></div>
    <div className="tpoints">{POINTS.map(([h, t]) => <article key={h}><h3>{h}</h3><p>{t}</p></article>)}</div></section>)
}
