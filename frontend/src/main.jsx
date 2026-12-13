import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { CartProvider } from './cart.jsx'
import './styles.css'
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter
createRoot(document.getElementById('root')).render(<Router><CartProvider><App/></CartProvider></Router>)
