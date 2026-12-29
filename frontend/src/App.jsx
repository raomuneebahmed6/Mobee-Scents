import { Routes, Route, Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useCart } from './cart.jsx'
import { waLink } from './api.js'
import { SHOWN } from './collections.js'
import MenuIcon from './MenuIcon.jsx'
import Social from './Social.jsx'
import { Drawer } from './components.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
import Collection from './pages/Collection.jsx'
import Testers, { Gifts } from './pages/Testers.jsx'
import Reserve from './pages/Reserve.jsx'
import Custom from './pages/Custom.jsx'
import Finder from './pages/Finder.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Blog from './pages/Blog.jsx'
import Track from './pages/Track.jsx'
import { S } from './site.js'
import { pageView } from './tags.js'
export const Logo = ({ white }) => <Link to="/" className="logo" aria-label="Mobee Scents home"><img src={import.meta.env.BASE_URL + (white ? 'img/logo-white.png' : 'img/logo-black.png')} alt="Mobee Scents"/></Link>
function ToTop() {
  const [on, setOn] = useState(false)
  useEffect(() => { const f = () => setOn(window.scrollY > 600); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f) }, [])
  return <button className={'totop' + (on ? ' on' : '')} aria-label="Back to top" tabIndex={on ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
}
// the header, the phone menu and the footer use the same names
const LINKS = [['/', 'Home'], ['/shop', 'Shop'], ['/reserve', 'Reserve'], ['/testers', 'Testers'], ['/gifts', 'Gift boxes'], ['/custom', 'Customize'], ['/finder', 'Find your scent'], ['/blog', 'Blog'], ['/track', 'Track order'], ['/about', 'About'], ['/contact', 'Contact']]
export default function App() {
  const { count, setOpen, sale } = useCart(), { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  useEffect(() => { window.scrollTo(0, 0); setOpen(false); setMenu(false); pageView(pathname) }, [pathname])
  // while the phone menu is open, only the menu scrolls
  useEffect(() => { document.body.style.overflow = menu ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [menu])
  const TICK = [sale.active && `${sale.label}: ${sale.percent}% off`, ...S.ticker].filter(Boolean), g = S.general
  // winter dressing is tied to the sale: switch the sale off and it all goes away
  useEffect(() => { document.body.classList.toggle('winter', !!sale.active) }, [sale.active])
  return (<>
    {sale.active && <div className="snow" aria-hidden="true"><i/><i/><i/></div>}
    <div className="tick"><div>{[0, 1, 2, 3].map(k => TICK.map(t => <span key={k + t}>{t}</span>))}</div></div>
    <header className="nav"><nav aria-label="Main"><button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><span/><span/><span/></button><NavLink to="/" end>Home</NavLink><NavLink to="/shop">Shop</NavLink>
      <div className="dd"><button className="ddb" aria-haspopup="true">Collections <i>▾</i></button>
        <div className="ddm">{SHOWN.map(c => <Link key={c.slug} className={'m-' + c.slug} to={'/collection/' + c.slug}><MenuIcon slug={c.slug}/>{c.name}</Link>)}</div></div>
      <NavLink className="rlink" to="/reserve">Reserve</NavLink><NavLink to="/testers">Testers</NavLink><NavLink to="/gifts">Gifts</NavLink><NavLink to="/finder">Find your scent</NavLink></nav>
      <Logo/><nav className="r"><NavLink className="rl" to="/custom">Customize</NavLink><NavLink className="rl" to="/blog">Blog</NavLink><NavLink className="rl" to="/about">About</NavLink><NavLink className="rl" to="/contact">Contact</NavLink><a className="wa" href={waLink('Hi Mobee Scents, I need help choosing a perfume.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <button className="bag" onClick={() => setOpen(true)} aria-label="Open cart"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 4h2l2.2 11h11l2-8H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg> Cart <span key={count} className="pop">{count}</span></button></nav>
      {menu && <div className="mnav" role="navigation" aria-label="Menu">
        <div className="mlinks">{LINKS.map(([to, label]) => <NavLink key={to} to={to} end>{label}</NavLink>)}</div>
        <h4>Collections</h4>
        <div className="mcols">{SHOWN.map(c => <Link key={c.slug} className={'m-' + c.slug} to={'/collection/' + c.slug}><MenuIcon slug={c.slug}/>{c.name}</Link>)}</div>
        <a className="btn mwa" href={waLink('Hi Mobee Scents, I need help choosing a perfume.')} target="_blank" rel="noreferrer">WhatsApp us</a></div>}</header>
    <main><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/reserve" element={<Reserve/>}/><Route path="/custom" element={<Custom/>}/><Route path="/gifts" element={<Gifts/>}/><Route path="/finder" element={<Finder/>}/><Route path="/about" element={<About/>}/><Route path="/contact" element={<Contact/>}/><Route path="/product/:id" element={<Product/>}/><Route path="/collection/:slug" element={<Collection/>}/><Route path="/testers" element={<Testers/>}/><Route path="/blog" element={<Blog/>}/><Route path="/blog/:slug" element={<Blog/>}/><Route path="/cart" element={<Cart/>}/><Route path="*" element={<section className="wrap" style={{ textAlign: 'center', padding: '80px 20px' }}><h1>Page not found</h1><p>This page does not exist.</p><Link className="btn" to="/shop">See all perfumes</Link></section>}/><Route path="/track" element={<Track/>}/></Routes></main>
    <footer><div className="fbig"><Logo white/><p>{g.footer}</p></div>
      <div className="fquick"><h4>Quick links</h4><div>{LINKS.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</div></div>
      <div><h4>Collections</h4>{SHOWN.map(c => <Link key={c.slug} to={'/collection/' + c.slug}>{c.name}</Link>)}</div>
      <div><h4>Contact us</h4><span>{g.address}</span>{[g.phone, g.phone2].filter(Boolean).map(n => <a key={n} href={'tel:' + n.replace(/[^+0-9]/g, '')}>{n}</a>)}<a href={'mailto:' + g.email}>{g.email}</a><Social/></div>
      <div className="fine"><p>{g.disclaimer}</p>© 2026 Mobee Scents, Lahore</div></footer>
    <ToTop/>
    <a className="wafab" href={waLink('Hi Mobee Scents, I have a question.')} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.100.4 0 .6l-.4.600c-.2.200-.3.300-.1.600.2.300.9 1.400 1.900 2.200 1.300 1.100 2.300 1.400 2.700 1.600.3.100.5.100.7-.1l.9-1.100c.2-.3.4-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.200.1.800-.1 1.400z"/></svg></a>
    <Drawer/>
  </>)
}
