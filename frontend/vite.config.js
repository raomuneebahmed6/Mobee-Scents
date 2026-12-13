import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Preview build (artifact) uses relative paths + memory router; real build uses '/' + BrowserRouter
export default defineConfig({ plugins:[react()], base: process.env.VITE_PREVIEW ? './' : '/', server:{ proxy:{ '/api':'http://localhost:8000' } } })
