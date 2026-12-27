import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app'
import { MainPage } from './main_page'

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