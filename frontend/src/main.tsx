import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthProvider'
import { SoundProvider } from './sound/SoundProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <SoundProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </SoundProvider>
    </BrowserRouter>
  </StrictMode>,
)