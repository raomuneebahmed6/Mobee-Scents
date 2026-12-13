import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useCart } from './cart.jsx'
import { waLink } from './api.js'
import { COLLECTIONS } from './collections.js'
import { Drawer } from './components.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
import Collection from './pages/Collection.jsx'
import Testers from './pages/Testers.jsx'
import Blog from './pages/Blog.jsx'
export const Logo = ({ white }) => <Link to="/" className="logo" aria-label="Mobee Scents home"><img src={import.meta.env.BASE_URL + (white ? 'img/logo-white.png' : 'img/logo-black.png')} alt="Mobee Scents"/></Link>
export const DISCLAIMER = 'Mobee Scents offers impressions: fragrances inspired by the style of popular designer and niche perfumes. Brand names are used only to describe a scent style. We are not affiliated with, or endorsed by, the original brands.'
export default function App() {
  const { count, setOpen, sale } = useCart(), { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  useEffect(() => { window.scrollTo(0, 0); setOpen(false); setMenu(false) }, [pathname])
  const TICK = [sale.active && `${sale.label}: ${sale.percent}% off`, 'Cash on delivery all over Pakistan', 'Free shipping above Rs. 3,500', 'Testers from Rs. 350', 'Lahore, Karachi and Islamabad in 1–3 days'].filter(Boolean)
  return (<>
    <div className="tick"><div>{[0, 1, 2, 3].map(k => TICK.map(t => <span key={k + t}>{t}</span>))}</div></div>
    <header className="nav"><nav aria-label="Main"><button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><span/><span/><span/></button><NavLink to="/" end>Home</NavLink><NavLink to="/shop">Shop</NavLink>
      <div className="dd"><button className="ddb" aria-haspopup="true">Collections <i>▾</i></button>
        <div className="ddm">{COLLECTIONS.map(c => <Link key={c.slug} to={'/collection/' + c.slug}>{c.name}</Link>)}</div></div>
      <NavLink to="/testers">Testers</NavLink><NavLink to="/blog">Blog</NavLink></nav>
      <Logo/><nav className="r"><a className="wa" href={waLink('Hi Mobee Scents, I need help choosing a perfume.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <button className="bag" onClick={() => setOpen(true)} aria-label="Open bag">Bag <span key={count} className="pop">{count}</span></button></nav></header>
    {menu && <nav className="mnav" aria-label="Menu"><NavLink to="/" end>Home</NavLink><NavLink to="/shop">Shop all perfumes</NavLink><NavLink to="/testers">Testers &amp; boxes</NavLink>{COLLECTIONS.slice(0, 2).map(c => <NavLink key={c.slug} to={'/collection/' + c.slug}>{c.name}</NavLink>)}<NavLink to="/blog">Blog</NavLink><NavLink to="/cart">Your bag</NavLink><a href={waLink('Hi Mobee Scents, I need help choosing a perfume.')} target="_blank" rel="noreferrer">WhatsApp us</a></nav>}
    <main><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<Product/>}/><Route path="/collection/:slug" element={<Collection/>}/><Route path="/testers" element={<Testers/>}/><Route path="/blog" element={<Blog/>}/><Route path="/blog/:slug" element={<Blog/>}/><Route path="/cart" element={<Cart/>}/></Routes></main>
    <footer><div className="fbig"><Logo white/><p>Impression perfumes from Lahore in four sizes, with cash on delivery all over Pakistan.</p></div>
      <div><h4>Shop</h4><Link to="/shop">All fragrances</Link><Link to="/testers">Testers &amp; boxes</Link>{COLLECTIONS.slice(0, 4).map(c => <Link key={c.slug} to={'/collection/' + c.slug}>{c.name}</Link>)}</div>
      <div><h4>Explore</h4><Link to="/blog">Blog</Link>{COLLECTIONS.slice(4).map(c => <Link key={c.slug} to={'/collection/' + c.slug}>{c.name}</Link>)}</div>
      <div><h4>Contact</h4><span>Gulberg III, Lahore, Pakistan</span><a href="tel:+923006622266">+92 300 6622266</a><a href="tel:+923331322717">+92 333 1322717</a><a href="mailto:support@mobeescents.com">support@mobeescents.com</a></div>
      <div className="fine"><p>{DISCLAIMER}</p>© 2026 Mobee Scents, Lahore</div></footer>
    <a className="wafab" href={waLink('Hi Mobee Scents, I have a question.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.100.4 0 .6l-.4.600c-.2.200-.3.300-.1.600.2.300.9 1.400 1.900 2.200 1.300 1.100 2.300 1.400 2.700 1.600.3.100.5.100.7-.1l.9-1.100c.2-.3.4-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z"/></svg></a>
    <Drawer/>
  </>)
}
