import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useCart } from './cart.jsx'
import { waLink } from './api.js'
import { COLLECTIONS } from './collections.js'
import MenuIcon from './MenuIcon.jsx'
import { Drawer } from './components.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
import Collection from './pages/Collection.jsx'
import Testers from './pages/Testers.jsx'
import Reserve from './pages/Reserve.jsx'
import Custom from './pages/Custom.jsx'
import Finder from './pages/Finder.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Blog from './pages/Blog.jsx'
export const Logo = ({ white }) => <Link to="/" className="logo" aria-label="Mobee Scents home"><img src={import.meta.env.BASE_URL + (white ? 'img/logo-white.png' : 'img/logo-black.png')} alt="Mobee Scents"/></Link>
// social pages; an icon shows only when its address is filled in
const SOCIAL = { Instagram: 'https://www.instagram.com/mobeescents/', Facebook: 'https://www.facebook.com/profile.php?id=61593584866396', WhatsApp: 'https://wa.me/923006622266' }
const ICON = { Instagram: <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></>,
  Facebook: <path d="M14 21v-7h3l.5-3.5H14V8.5c0-1 .4-1.800 1.900-1.800H17.700V3.600c-.3 0-1.400-.1-2.600-.1-2.600 0-4.300 1.600-4.300 4.400v2.600H8V14h2.800v7z"/>,
  WhatsApp: <><path d="M3 21l1.600-4.700A8.500 8.500 0 1 1 8 19.500z"/><path d="M9 8.500c0 4 2.500 6.500 6.500 6.500l.8-1.600-2.200-1-1 1c-1.200-.5-2.200-1.500-2.700-2.700l1-1-1-2.200z"/></> }
const Social = () => <div className="social">{Object.entries(SOCIAL).filter(([, url]) => url).map(([name, url]) => <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={'Mobee Scents on ' + name}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">{ICON[name]}</svg></a>)}</div>
function ToTop() {
  const [on, setOn] = useState(false)
  useEffect(() => { const f = () => setOn(window.scrollY > 600); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  return <button className={'totop' + (on ? ' on' : '')} aria-label="Back to top" tabIndex={on ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
}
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
        <div className="ddm">{COLLECTIONS.map(c => <Link key={c.slug} className={'m-' + c.slug} to={'/collection/' + c.slug}><MenuIcon slug={c.slug}/>{c.name}</Link>)}</div></div>
      <NavLink className="rlink" to="/reserve">Reserve</NavLink><NavLink to="/testers">Testers</NavLink></nav>
      <Logo/><nav className="r"><NavLink className="rl" to="/custom">Customize</NavLink><NavLink className="rl" to="/blog">Blog</NavLink><NavLink className="rl" to="/about">About</NavLink><NavLink className="rl" to="/contact">Contact</NavLink><a className="wa" href={waLink('Hi Mobee Scents, I need help choosing a perfume.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <button className="bag" onClick={() => setOpen(true)} aria-label="Open bag">Bag <span key={count} className="pop">{count}</span></button></nav></header>
    {menu && <nav className="mnav" aria-label="Menu"><NavLink to="/" end>Home</NavLink><NavLink to="/shop">Shop all perfumes</NavLink><NavLink to="/reserve">Mobee Reserve</NavLink><NavLink to="/finder">Find your scent</NavLink><NavLink to="/custom">Make your own</NavLink><NavLink to="/about">About us</NavLink><NavLink to="/contact">Contact us</NavLink><NavLink to="/testers">Testers &amp; boxes</NavLink>{COLLECTIONS.slice(0, 2).map(c => <NavLink key={c.slug} to={'/collection/' + c.slug}>{c.name}</NavLink>)}<NavLink to="/blog">Blog</NavLink><NavLink to="/cart">Your bag</NavLink><a href={waLink('Hi Mobee Scents, I need help choosing a perfume.')} target="_blank" rel="noreferrer">WhatsApp us</a></nav>}
    <main><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/reserve" element={<Reserve/>}/><Route path="/custom" element={<Custom/>}/><Route path="/finder" element={<Finder/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/><Route path="/product/:id" element={<Product/>}/><Route path="/collection/:slug" element={<Collection/>}/><Route path="/testers" element={<Testers/>}/><Route path="/blog" element={<Blog/>}/><Route path="/blog/:slug" element={<Blog/>}/><Route path="/cart" element={<Cart/>}/></Routes></main>
    <footer><div className="fbig"><Logo white/><p>Mobee Scents is a perfume brand from Lahore. We make impression Eau de Parfum inspired by the scents you already love, in 5 ml, 10 ml, 30 ml and 50 ml, with cash on delivery all over Pakistan.</p></div>
      <div><h4>Quick links</h4><Link to="/">Home</Link><Link to="/shop">Shop all perfumes</Link><Link to="/reserve">Mobee Reserve</Link><Link to="/finder">Find your scent</Link><Link to="/custom">Make your own perfume</Link><Link to="/testers">Testers &amp; boxes</Link><Link to="/about">About us</Link><Link to="/contact">Contact us</Link><Link to="/blog">Blog</Link><Link to="/cart">Your bag</Link></div>
      <div><h4>Collections</h4>{COLLECTIONS.map(c => <Link key={c.slug} to={'/collection/' + c.slug}>{c.name}</Link>)}</div>
      <div><h4>Contact us</h4><span>Gulberg III, Lahore, Pakistan</span><a href="tel:+923006622266">+92 300 6622266</a><a href="tel:+923331322717">+92 333 1322717</a><a href="mailto:support@mobeescents.com">support@mobeescents.com</a><Social/></div>
      <div className="fine"><p>{DISCLAIMER}</p>© 2026 Mobee Scents, Lahore</div></footer>
    <ToTop/>
    <a className="wafab" href={waLink('Hi Mobee Scents, I have a question.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.100.4 0 .6l-.4.600c-.2.200-.3.300-.1.600.2.300.9 1.400 1.900 2.200 1.300 1.100 2.300 1.400 2.700 1.600.3.100.5.100.7-.1l.9-1.100c.2-.3.4-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z"/></svg></a>
    <Drawer/>
  </>)
}
