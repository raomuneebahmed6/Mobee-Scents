// PHP API first, static products.json as fallback so the demo also works without PHP.
const B = import.meta.env.BASE_URL
export const WA = '923006622266'
export const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`
let cache
export async function getProducts() {
  if (cache) return cache
  for (const url of ['api/products.php', 'products.json']) {
    try { const r = await fetch(B + url); if (r.ok) { const d = await r.json(); if (Array.isArray(d)) return (cache = d.map(p => ({ ...p, img: B + p.img }))) } } catch {}
  }
  return []
}
export async function placeOrder(payload) {
  const r = await fetch(B + 'api/order.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Order failed'); return d
}
export const inr = n => 'Rs. ' + n.toLocaleString('en-IN')
