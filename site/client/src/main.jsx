import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/globals.css'
import App from './App'
import AuthGate from './components/AuthGate'
import { applyFontStylesheet } from './utils/fontStylesheet'
import { skipBootLoader } from './utils/bootLoader'

applyFontStylesheet()
skipBootLoader()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Route changes run as transitions: the current page stays on screen until the next one is
        ready, so moving between pages never flashes a loading screen (App.jsx preloads them too). */}
    <BrowserRouter future={{ v7_startTransition: true }}>
      <AuthGate>
        <App />
      </AuthGate>
    </BrowserRouter>
  </StrictMode>
)
