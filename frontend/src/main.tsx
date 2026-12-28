import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { z } from 'zod'
import './index.css'
import App from './app'
import { MainPage } from './main_page'

// privzeta sporočila o napakah v slovenščini
z.config(z.locales.sl())

const rootElement = document.getElementById('root')

if (!rootElement) {
    throw new Error('Root element is missing')
}

createRoot(rootElement).render(
    <StrictMode>
        {window.location.pathname === '/login'
            ? <App />
            : <MainPage />}
    </StrictMode>,
)