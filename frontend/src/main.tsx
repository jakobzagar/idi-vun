import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { z } from 'zod'
import './index.css'
import App from './app'
import { MainPage } from './main_page'
import { GalleryPage } from './gallery/gallery_page'
import { EventDetailsPage } from './event_details_page'
import { CreateEventPage } from './create_event/create_event_page'

// privzeta sporočila o napakah v slovenščini
z.config(z.locales.sl())

const rootElement = document.getElementById('root')

if (!rootElement) {
    throw new Error('Root element is missing')
}

function getPage() {
    const path = window.location.pathname
    if (path === '/login') return <App />
    if (path === '/events/new' || path === '/events/new/') return <CreateEventPage />
    if (path === '/gallery' || path === '/gallery/') return <GalleryPage />
    if (/^\/event\/\d+\/?$/.test(path)) return <EventDetailsPage />
    return <MainPage />
}

createRoot(rootElement).render(
    <StrictMode>{getPage()}</StrictMode>,
)
