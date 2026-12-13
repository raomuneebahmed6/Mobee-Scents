// PHP API first, static JSON as fallback so the demo also works without PHP.
const B = import.meta.env.BASE_URL
export const WA = '923006622266', FREE_SHIP = 3500
export const waLink = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`
const get = async urls => { for (const u of urls) { try { const r = await fetch(B + u); if (r.ok) return await r.json() } catch {} } return null }
let pc, cc
export async function getProducts() { if (pc) return pc; const d = await get(['api/products.php', 'products.json']); return Array.isArray(d) ? (pc = d.map(p => ({ ...p, img: B + p.img, img5: p.img5 && B + p.img5, img10: p.img10 && B + p.img10, img30: p.img30 && B + p.img30 }))) : [] }
export async function getConfig() { return cc || (cc = (await get(['api/config.php', 'config.json'])) || { sale: { active: false }, boxes: [] }) }
export async function placeOrder(payload) {
  const r = await fetch(B + 'api/order.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Order failed'); return d
}
export const imgFor = (p, size) => (size === 5 && p.img5) || (size === 10 && p.img10) || (size === 30 && p.img30) || p.img
export const inr = n => 'Rs. ' + n.toLocaleString('en-IN')
export const SIZES = [[5, 't5', '5 ml tester'], [10, 't10', '10 ml tester'], [30, 'price30', '30 ml'], [50, 'price', '50 ml']]
export const listPrice = (p, size) => p[SIZES.find(s => s[0] === size)[1]]
