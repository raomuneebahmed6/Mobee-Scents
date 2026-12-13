import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import { CartProvider } from './cart.jsx'
import './styles.css'
import { applySite } from './site.js'
import { startTags } from './tags.js'
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter
// the owner's changes and tracking ids come first; if the server is slow the built-in words are used
fetch('/api/site.php', { signal: AbortSignal.timeout?.(3000) }).then(r => r.json()).then(d => { applySite(d.content); startTags(d.tags) }).catch(() => {})
  .finally(() => createRoot(document.getElementById('root')).render(<Router><CartProvider><App/></CartProvider></Router>))
