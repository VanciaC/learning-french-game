import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthProvider'
import { fullscreen } from './pwa/fullscreen'
import { installPrompt } from './pwa/installPrompt'
import { SoundProvider } from './sound/SoundProvider'

// Le navigateur propose l'installation une seule fois, très tôt : on écoute avant d'afficher la page.
installPrompt.listen()
fullscreen.listen()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <SoundProvider>
          <App />
        </SoundProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)