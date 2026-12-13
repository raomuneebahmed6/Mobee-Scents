// Tries the PHP API first; falls back to static products.json so the demo works even without PHP.
export const BRAND = 'Mobee Scents'
let cache
export async function getProducts() {
  if (cache) return cache
  for (const url of ['api/products.php', 'products.json']) {
    try { const r = await fetch(url); if (r.ok) { const d = await r.json(); if (Array.isArray(d)) return (cache = d) } } catch {}
  }
  return []
}
export async function placeOrder(payload) {
  const r = await fetch('api/order.php', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) })
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Order failed'); return d
}
export const inr = n => 'Rs. ' + n.toLocaleString('en-IN')
