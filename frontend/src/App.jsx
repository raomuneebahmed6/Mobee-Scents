import { Routes, Route, Link, NavLink } from 'react-router-dom'
import { useCart } from './cart.jsx'
import { BRAND } from './api.js'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
export default function App() {
  const { count } = useCart()
  return (<>
    <div className="bar">Cash on Delivery Nationwide</div>
    <header className="nav"><Link to="/" className="logo">{BRAND}</Link>
      <nav><NavLink to="/shop">Shop</NavLink><NavLink to="/cart">Cart ({count})</NavLink></nav></header>
    <main><Routes><Route path="/" element={<Home/>}/><Route path="/shop" element={<Shop/>}/><Route path="/product/:id" element={<Product/>}/><Route path="/cart" element={<Cart/>}/></Routes></main>
    <footer><b>{BRAND}</b><span>Fine fragrances · Demo store</span></footer>
  </>)
}
