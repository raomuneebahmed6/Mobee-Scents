import { track } from './tags.js'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { getConfig, imgFor } from './api.js'
const Ctx = createContext()
export const useCart = () => useContext(Ctx)
export function CartProvider({ children }) {
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem('cart') || '[]') } catch { return [] } })
  const [cfg, setCfg] = useState({ sale: { active: false }, boxes: [] }), [open, setOpen] = useState(false), [toast, setToast] = useState(''), t = useRef()
  useEffect(() => { getConfig().then(setCfg) }, [])
  useEffect(() => { try { localStorage.setItem('cart', JSON.stringify(items)) } catch {} }, [items])
  const sale = cfg.sale || { active: false }
  const px = n => sale.active ? Math.round(n * (100 - sale.percent) / 100) : n   // same rounding as order.php
  const put = (key, row) => { setItems(c => c.some(i => i.key === key) ? c.map(i => i.key === key ? { ...i, qty: i.qty + 1 } : i) : [...c, { key, ...row, qty: 1 }]); setOpen(true) }
  const add = (p, size = 30, list) => (track('cart', { value: px(list), name: p.name }), put(p.id + '-' + size, { id: p.id, size, name: p.name, label: size <= 10 ? `${size} ml tester` : `${size} ml`, price: px(list), was: sale.active ? list : 0, img: imgFor(p, size) }))
  const addBox = (b, img, picks, names) => put(b.id + ':' + (b.sizes ? picks : [...picks].sort()).join('+'), { id: b.id, size: 0, picks, name: b.name, label: names, price: px(b.price), was: sale.active ? b.price : 0, img })
  // drop packs saved in this browser that are no longer sold
  useEffect(() => { if (cfg.boxes.length) setItems(c => c.filter(i => i.size || (i.picks && cfg.boxes.some(b => b.id === i.id)))) }, [cfg])
  const setQty = (key, q) => setItems(c => q < 1 ? c.filter(i => i.key !== key) : c.map(i => i.key === key ? { ...i, qty: q } : i))
  const clear = () => setItems([])
  const count = items.reduce((a, i) => a + i.qty, 0), total = items.reduce((a, i) => a + i.qty * i.price, 0), saved = items.reduce((a, i) => a + i.qty * ((i.was || i.price) - i.price), 0)
  return <Ctx.Provider value={{ items, add, addBox, setQty, clear, count, total, saved, sale, px, boxes: cfg.boxes, open, setOpen, toast }}>{children}</Ctx.Provider>
}
