import React from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, MemoryRouter } from 'react-router-dom'
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : HashRouter
import App from './App.jsx'
import { CartProvider } from './cart.jsx'
import './styles.css'
createRoot(document.getElementById('root')).render(<Router><CartProvider><App/></CartProvider></Router>)
