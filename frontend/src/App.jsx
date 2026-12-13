import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useCart } from './cart.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
export const Wordmark = () => <Link to="/" className="mark">mobee<i>scents</i></Link>
export default function App() {
  const { count } = useCart(), { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (<>
    <header className="nav"><nav><NavLink to="/shop">Shop</NavLink><a href="#about" onClick={e => { e.preventDefault(); document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }) }}>Story</a></nav>
      <Wordmark/><nav className="r"><NavLink to="/cart" className="bag">Bag <span>{count}</span></NavLink></nav></header>
    <main><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<Product/>}/><Route path="/cart" element={<Cart/>}/></Routes></main>
    <footer><div><Wordmark/><p>Fine fragrances, delivered across Pakistan.<br/>Cash on delivery nationwide.</p></div>
      <div><b>Shop</b><Link to="/shop?f=Fresh">Fresh</Link><Link to="/shop?f=Woody">Woody</Link><Link to="/shop?f=Oriental">Oriental</Link><Link to="/shop?f=Musk">Musk</Link></div>
      <div><b>Help</b><span>Cash on delivery</span><span>50 ml &amp; 30 ml sizes</span><span>Demo store</span></div></footer>
  </>)
}
