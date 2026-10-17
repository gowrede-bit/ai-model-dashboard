import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { validateSeedData } from './data/validateSeedData'
import { bootstrapAuth } from './services/authStore'

if (import.meta.env.DEV) {
  validateSeedData()
}

// Start resolving the stored session before React mounts, so the header does not have to show a
// "checking" placeholder for a full round trip after the first paint.
bootstrapAuth()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
