import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useCart } from './cart.jsx'
import { waLink } from './api.js'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
export const Logo = () => <Link to="/" className="logo" aria-label="Mobee Scents home"><b>MOBEE</b><span>SCENTS</span></Link>
const TICK = ['Cash on delivery nationwide', 'Free shipping above Rs. 3,500', 'Lahore · Karachi · Islamabad in 1–3 days', 'Long-lasting EDP', 'Gift-ready packaging']
export default function App() {
  const { count, toast } = useCart(), { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (<>
    <div className="tick"><div>{[0, 1, 2, 3].map(k => TICK.map(t => <span key={k + t}>{t}</span>))}</div></div>
    <header className="nav"><nav aria-label="Main"><NavLink to="/shop">Shop</NavLink><Link to="/shop?f=Woody">Woody</Link><Link to="/shop?f=Fresh">Fresh</Link></nav>
      <Logo/><nav className="r"><a className="wa" href={waLink('Hi Mobee Scents, I need help choosing a perfume.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <NavLink to="/cart" className="bag">Bag <span key={count} className="pop">{count}</span></NavLink></nav></header>
    <main><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<Product/>}/><Route path="/cart" element={<Cart/>}/></Routes></main>
    <footer><div className="fbig"><Logo/><p>Premium long-lasting perfumes, made easy to choose and beautiful to wear. Delivered across Pakistan.</p></div>
      <div><h4>Shop</h4><Link to="/shop">All fragrances</Link><Link to="/shop?f=Fresh">Fresh</Link><Link to="/shop?f=Woody">Woody</Link><Link to="/shop?f=Oriental">Oriental</Link><Link to="/shop?f=Musk">Musk</Link></div>
      <div><h4>Contact</h4><span>Gulberg III, Lahore, Pakistan</span><a href="tel:+923006622266">+92 300 6622266</a><a href="tel:+923331322717">+92 333 1322717</a><a href="mailto:support@mobeescents.com">support@mobeescents.com</a></div>
      <div className="fine">© 2026 Mobee Scents · Demo build</div></footer>
    <div className={'toast' + (toast ? ' on' : '')} role="status">{toast}</div>
  </>)
}
