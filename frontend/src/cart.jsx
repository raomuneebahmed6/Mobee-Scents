import { createContext, useContext, useEffect, useState } from 'react'
const Ctx = createContext()
export const useCart = () => useContext(Ctx)
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'))
  useEffect(() => localStorage.setItem('cart', JSON.stringify(items)), [items])
  const add = (p, size = 50) => { const key = p.id + '-' + size, price = size === 50 ? p.price : p.price30; setItems(c => c.some(i => i.key === key) ? c.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i) : [...c, { key, id: p.id, size, name: p.name, price, img: p.img, qty: 1 }]) }
  const setQty = (key, q) => setItems(c => q < 1 ? c.filter(i => i.key !== key) : c.map(i => i.key === key ? { ...i, qty: q } : i))
  const clear = () => setItems([])
  const count = items.reduce((a, i) => a + i.qty, 0), total = items.reduce((a, i) => a + i.qty * i.price, 0)
  return <Ctx.Provider value={{ items, add, setQty, clear, count, total }}>{children}</Ctx.Provider>
}
