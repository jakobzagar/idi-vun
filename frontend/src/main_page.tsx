import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { getUsername, logout } from './auth_api'
import './main_page.css'

type EventItem = {
    id: number
    name: string
    city: string
    category: string
    date: string
    dateValue: string
    region: string
    organizer: string
    time: string
    longitude: number
    latitude: number
    description: string
    image: string
}

type Coordinates = number[][]

type MapGeometry =
    | { type: 'Polygon'; coordinates: Coordinates[] }
    | { type: 'MultiPolygon'; coordinates: Coordinates[][] }

const EVENTS: EventItem[] = [
    {
        id: 1,
        name: 'Večer elektronske glasbe',
        city: 'Ljubljana',
        category: 'Glasba',
        date: '9. januar 2027',
        dateValue: '2027-01-09',
        region: 'Osrednjeslovenska',
        organizer: 'Demo organizator Ljubljana',
        time: '21:00',
        longitude: 14.5058,
        latitude: 46.0569,
        description: 'Večer elektronske glasbe in druženja.',
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600'
    },
    {
        id: 2,
        name: 'Zimski koncert',
        city: 'Maribor',
        category: 'Glasba',
        date: '10. januar 2027',
        dateValue: '2027-01-10',
        region: 'Podravska',
        organizer: 'Demo organizator Maribor',
        time: '19:00',
        longitude: 15.6459,
        latitude: 46.5547,
        description: 'Glasbeni večer z nastopi v živo.',
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600'
    },
    {
        id: 3,
        name: 'Študentska zabava',
        city: 'Celje',
        category: 'Zabava',
        date: '15. januar 2027',
        dateValue: '2027-01-15',
        region: 'Savinjska',
        organizer: 'Demo organizator Celje',
        time: '22:00',
        longitude: 15.2677,
        latitude: 46.239,
        description: 'Druženje študentov ob dobri glasbi.',
        image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600'
    },
    {
        id: 4,
        name: 'Kulturni večer',
        city: 'Koper',
        category: 'Kultura',
        date: '16. januar 2027',
        dateValue: '2027-01-16',
        region: 'Obalno-kraška',
        organizer: 'Demo organizator Koper',
        time: '18:00',
        longitude: 13.7302,
        latitude: 45.5481,
        description: 'Večer kulture, umetnosti in druženja.',
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600'
    }
]

const CITIES = [...new Set(EVENTS.map((event) => event.city))]
const REGIONS = [...new Set(EVENTS.map((event) => event.region))]
const FAVORITES_KEY = 'idi-vun-favorites'

const GALLERY = [
    {
        title: 'Glasbeni večer',
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600'
    },
    {
        title: 'Večer elektronske glasbe',
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600'
    },
    {
        title: 'Festivalski utrinek',
        image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=600'
    }
]

// Priljubljene dogodke začasno hranimo v brskalniku.
function readFavorites(): number[] {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')

        return Array.isArray(value)
            ? value.filter((item): item is number => typeof item === 'number')
            : []
    } catch {
        return []
    }
}

const CATEGORIES = [
    'Vsi dogodki',
    'Glasba',
    'Zabava',
    'Šport',
    'Kultura'
]

// Geografske koordinate pretvorimo v koordinate zemljevida.
function projectCoordinates(longitude: number, latitude: number) {
    return {
        x: 40 + (longitude - 13.35) * 210,
        y: 35 + (46.88 - latitude) * 303
    }
}

// Iz geografskih podatkov izdelamo SVG-obris Slovenije.
function createMapPath(geometry: MapGeometry) {
    const polygons = geometry.type === 'Polygon'
        ? [geometry.coordinates]
        : geometry.coordinates

    return polygons.map((polygon) =>
        polygon.map((ring) =>
            ring.map(([longitude, latitude], index) => {
                const { x, y } = projectCoordinates(longitude, latitude)

                return `${index === 0 ? 'M' : 'L'} ${x} ${y}`
            }).join(' ') + ' Z'
        ).join(' ')
    ).join(' ')
}

function AccountMenu() {
    const [username, setUsername] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [loggingOut, setLoggingOut] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        let active = true
        getUsername()
            .then((name) => {
                if (active) setUsername(name)
            })
            .catch(() => {
                if (active) setError('Prijave ni bilo mogoče preveriti. Osveži stran.')
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [])

    async function handleLogout() {
        setLoggingOut(true)
        setError('')
        try {
            await logout()
            setUsername(null)
        } catch {
            setError('Odjava ni uspela. Poskusi znova.')
        } finally {
            setLoggingOut(false)
        }
    }

    if (loading) return <span role="status">Preverjam prijavo …</span>

    return (
        <div className="account-menu">
            {username ? (
                <>
                    <span className="account-name" title={username}>{username}</span>
                    <button className="login-button" type="button" onClick={handleLogout} disabled={loggingOut}>
                        {loggingOut ? 'Odjavljam …' : 'Odjavi se'}
                    </button>
                </>
            ) : (
                <a href="/login" className="login-button">Prijavi se</a>
            )}
            {error && <span className="account-error" role="alert">{error}</span>}
        </div>
    )
}

export function MainPage() {
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('Vsi dogodki')
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null)
    const [mapPath, setMapPath] = useState('')
    const [mapError, setMapError] = useState(false)
    const [zoom, setZoom] = useState(1)
    const [city, setCity] = useState('')
    const [region, setRegion] = useState('')
    const [date, setDate] = useState('')
    const [favorites, setFavorites] = useState<number[]>(readFavorites)
    const [favoritesOnly, setFavoritesOnly] = useState(false)
    const [mapOffset, setMapOffset] = useState({ x: 0, y: 0 })
    const [selectedPhoto, setSelectedPhoto] = useState<(typeof GALLERY)[number] | null>(null)
    const [hoveredEvent, setHoveredEvent] = useState<number | null>(null)
    const searchRef = useRef<HTMLInputElement>(null)
    const dragStart = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null)

    useEffect(() => {
        try {
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
        } catch {
            // Če shranjevanje ni na voljo, priljubljeni delujejo do osvežitve.
        }
    }, [favorites])

    function toggleFavorite(id: number) {
        setFavorites((previous) =>
            previous.includes(id)
                ? previous.filter((item) => item !== id)
                : [...previous, id]
        )
    }

    function resetFilters() {
        setSearch('')
        setCategory('Vsi dogodki')
        setCity('')
        setRegion('')
        setDate('')
        setFavoritesOnly(false)
    }

    function resetMap() {
        setZoom(1)
        setMapOffset({ x: 0, y: 0 })
    }

    function startDrag(event: PointerEvent<SVGSVGElement>) {
        if (event.button !== 0 || (event.target as Element).closest('.map-marker')) {
            return
        }

        dragStart.current = {
            x: event.clientX,
            y: event.clientY,
            offsetX: mapOffset.x,
            offsetY: mapOffset.y
        }

        event.currentTarget.setPointerCapture(event.pointerId)
    }

    function moveMap(event: PointerEvent<SVGSVGElement>) {
        const start = dragStart.current

        if (!start) {
            return
        }

        const bounds = event.currentTarget.getBoundingClientRect()
        const scale = Math.min(bounds.width / 780, bounds.height / 520) * zoom

        if (scale === 0) {
            return
        }

        setMapOffset({
            x: Math.max(-400, Math.min(400, start.offsetX - (event.clientX - start.x) / scale)),
            y: Math.max(-260, Math.min(260, start.offsetY - (event.clientY - start.y) / scale))
        })
    }

    function stopDrag() {
        dragStart.current = null
    }

    useEffect(() => {
        fetch('/slovenia.geojson')
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Zemljevida ni mogoče naložiti')
                }

                return response.json()
            })
            .then((data) => {
                setMapPath(createMapPath(data.features[0].geometry))
            })
            .catch(() => setMapError(true))
    }, [])

    useEffect(() => {
        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setSelectedEvent(null)
                setSelectedPhoto(null)
            }
        }

        window.addEventListener('keydown', handleEscape)

        return () => {
            window.removeEventListener('keydown', handleEscape)
        }
    }, [])

    const filteredEvents = EVENTS.filter((event) => {
        const matchesSearch = `${event.name} ${event.city} ${event.category}`
            .toLowerCase()
            .includes(search.toLowerCase().trim())

        const matchesCategory =
            category === 'Vsi dogodki' || event.category === category

        const matchesCity = !city || event.city === city
        const matchesRegion = !region || event.region === region
        const matchesDate = !date || event.dateValue === date
        const matchesFavorites = !favoritesOnly || favorites.includes(event.id)

        return matchesSearch && matchesCategory && matchesCity &&
            matchesRegion && matchesDate && matchesFavorites
    })

    return (
        <div className="main-page">

            <header className="main-header">
                <a className="main-logo" href="/">
                    idi<span>-vun</span>
                </a>

                <nav className="main-navigation">
                    <a href="#events" className="active">Dogodki</a>
                    <a href="/gallery">Galerija</a>
                    <button
                        type="button"
                        onClick={() => searchRef.current?.focus()}
                    >
                        Razišči
                    </button>
                </nav>

                <AccountMenu />
            </header>

            <main className="main-content">

                <section className="main-intro">
                    <h1>
                        Odkrij. Doživi. <span>Idi vun.</span>
                    </h1>

                    <p>
                        Odkrij prihajajoče dogodke po vsej Sloveniji.
                    </p>
                </section>

                <section className="event-filters" id="events">

                    <input
                        ref={searchRef}
                        className="event-search"
                        type="search"
                        placeholder="Poišči dogodek, kraj ali kategorijo ..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <div className="category-list">
                        {CATEGORIES.map((item) => (
                            <button
                                key={item}
                                type="button"
                                className={
                                    category === item
                                        ? 'category-button selected'
                                        : 'category-button'
                                }
                                onClick={() => setCategory(item)}
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    <div className="advanced-filters">
                        <label>
                            Kraj
                            <select value={city} onChange={(event) => setCity(event.target.value)}>
                                <option value="">Vsi kraji</option>
                                {CITIES.map((item) => <option key={item}>{item}</option>)}
                            </select>
                        </label>

                        <label>
                            Regija
                            <select value={region} onChange={(event) => setRegion(event.target.value)}>
                                <option value="">Vse regije</option>
                                {REGIONS.map((item) => <option key={item}>{item}</option>)}
                            </select>
                        </label>

                        <label>
                            Datum
                            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
                        </label>

                        <button
                            type="button"
                            className={favoritesOnly ? 'category-button selected' : 'category-button'}
                            onClick={() => setFavoritesOnly(!favoritesOnly)}
                            aria-pressed={favoritesOnly}
                        >
                            ♡ Priljubljeni ({favorites.length})
                        </button>

                        <button type="button" className="reset-filters" onClick={resetFilters}>
                            Počisti filtre
                        </button>
                    </div>
                </section>

                <div className="main-layout">

                    <section className="map-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Zemljevid dogodkov</h2>
                                <p>Razišči dogodke po Sloveniji.</p>
                            </div>

                            <span className="event-count">
                                {filteredEvents.length} dogodkov
                            </span>
                        </div>

                        <div className="map-container">

                            {mapError && (
                                <p>Zemljevida ni mogoče naložiti.</p>
                            )}

                            {!mapPath && !mapError && (
                                <p>Nalaganje zemljevida ...</p>
                            )}

                            <svg
                                viewBox={`${390 - 390 / zoom + mapOffset.x} ${260 - 260 / zoom + mapOffset.y} ${780 / zoom} ${520 / zoom}`}
                                className="slovenia-map"
                                onPointerDown={startDrag}
                                onPointerMove={moveMap}
                                onPointerUp={stopDrag}
                                onPointerCancel={stopDrag}
                                onLostPointerCapture={stopDrag}
                                aria-label="Zemljevid Slovenije"
                            >
                                <path
                                    d={mapPath}
                                    className="country-outline"
                                    fillRule="evenodd"
                                />

                                {filteredEvents.map((event) => {
                                    const { x, y } = projectCoordinates(
                                        event.longitude,
                                        event.latitude
                                    )

                                    return (
                                        <g
                                            key={event.id}
                                            className={hoveredEvent === event.id ? 'map-marker highlighted' : 'map-marker'}
                                            onMouseEnter={() => setHoveredEvent(event.id)}
                                            onMouseLeave={() => setHoveredEvent(null)}
                                            role="button"
                                            tabIndex={0}
                                            aria-label={event.name}
                                            onClick={() => setSelectedEvent(event)}
                                            onKeyDown={(keyEvent) => {
                                                if (keyEvent.key === 'Enter' || keyEvent.key === ' ') {
                                                    keyEvent.preventDefault()
                                                    setSelectedEvent(event)
                                                }
                                            }}
                                        >
                                            <title>{event.name} · {event.date}</title>
                                            <circle
                                                cx={x}
                                                cy={y}
                                                r={14 / zoom}
                                                className="marker-shadow"
                                            />

                                            <circle
                                                cx={x}
                                                cy={y}
                                                r={6 / zoom}
                                                className="marker-point"
                                            />

                                            <text
                                                x={x}
                                                y={y + 27 / zoom}
                                                fontSize={12 / zoom}
                                                className="marker-label"
                                            >
                                                {event.city}
                                            </text>
                                        </g>
                                    )
                                })}
                            </svg>

                            <div className="map-controls">
                                <button
                                    type="button"
                                    aria-label="Povečaj zemljevid"
                                    onClick={() => setZoom(Math.min(zoom + 0.25, 2.5))}
                                >
                                    +
                                </button>

                                <button
                                    type="button"
                                    aria-label="Pomanjšaj zemljevid"
                                    onClick={() => setZoom(Math.max(zoom - 0.25, 1))}
                                >
                                    −
                                </button>

                                <button
                                    type="button"
                                    aria-label="Ponastavi zemljevid"
                                    onClick={resetMap}
                                >
                                    ↺
                                </button>
                            </div>

                            <a
                                className="map-attribution"
                                href="https://www.geoboundaries.org/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                © geoBoundaries
                            </a>

                        </div>

                        <div className="map-legend">
                            <span />
                            Prihajajoči dogodki · Povleci za premik zemljevida
                        </div>

                    </section>

                    <section className="events-panel">

                        <div className="panel-heading">
                            <div>
                                <h2>Prihajajoči dogodki</h2>
                                <p>Ne zamudi dogajanja.</p>
                            </div>
                        </div>

                        <div className="event-list">

                            {filteredEvents.length === 0 && (
                                <p className="empty-events">
                                    Ni najdenih dogodkov.
                                </p>
                            )}

                            {filteredEvents.map((event) => (
                                <article
                                    className="event-card"
                                    key={event.id}
                                    onMouseEnter={() => setHoveredEvent(event.id)}
                                    onMouseLeave={() => setHoveredEvent(null)}
                                >
                                    <button
                                        type="button"
                                        className="event-card-content"
                                        onClick={() => setSelectedEvent(event)}
                                    >
                                        <img src={event.image} alt="" />

                                        <div className="event-information">
                                            <span className="event-category">{event.category}</span>
                                            <h3>{event.name}</h3>
                                            <p>{event.city}</p>
                                            <p>{event.date}</p>
                                            <p>{event.time}</p>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        className={favorites.includes(event.id) ? 'favorite-button saved' : 'favorite-button'}
                                        aria-label={favorites.includes(event.id) ? 'Odstrani iz priljubljenih' : 'Dodaj med priljubljene'}
                                        aria-pressed={favorites.includes(event.id)}
                                        onClick={() => toggleFavorite(event.id)}
                                    >
                                        {favorites.includes(event.id) ? '♥' : '♡'}
                                    </button>
                                </article>
                            ))}

                        </div>

                    </section>

                </div>

                <section className="extra-section">
                    <div className="panel-heading">
                        <div>
                            <h2>Izpostavljeni dogodki</h2>
                            <p>Izbor demonstracijskih prihajajočih dogodkov.</p>
                        </div>
                    </div>

                    <div className="extra-grid">
                        {EVENTS.slice(0, 3).map((event) => (
                            <button
                                type="button"
                                className="feature-card"
                                key={event.id}
                                onClick={() => setSelectedEvent(event)}
                            >
                                <img src={event.image} alt="" />
                                <div>
                                    <h3>{event.name}</h3>
                                    <p>{event.city} · {event.date}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                <section className="extra-section" id="gallery">
                    <div className="panel-heading">
                        <div>
                            <h2>Utrinki dogodkov</h2>
                            <a href="/gallery">Odpri galerijo</a>
                        </div>
                    </div>

                    <div className="extra-grid">
                        {GALLERY.map((photo) => (
                            <button
                                type="button"
                                className="feature-card"
                                key={photo.title}
                                onClick={() => setSelectedPhoto(photo)}
                            >
                                <img src={photo.image} alt={photo.title} />
                                <div><h3>{photo.title}</h3></div>
                            </button>
                        ))}
                    </div>
                </section>

                <footer className="main-footer">
                    © 2027 idi-vun · Demonstracijski dogodki
                </footer>

            </main>

            {selectedEvent && (
                <div
                    className="event-overlay"
                    onClick={() => setSelectedEvent(null)}
                >
                    <section
                        className="event-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedEvent.name}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="close-modal"
                            aria-label="Zapri"
                            onClick={() => setSelectedEvent(null)}
                        >
                            ×
                        </button>

                        <img src={selectedEvent.image} alt="" />

                        <div className="modal-content">

                            <span className="event-category">
                                {selectedEvent.category}
                            </span>

                            <h2>{selectedEvent.name}</h2>

                            <p>Kraj: {selectedEvent.city}</p>
                            <p>Datum: {selectedEvent.date}</p>
                            <p>Čas: {selectedEvent.time}</p>
                            <p>Organizator: {selectedEvent.organizer}</p>
                            <button
                                type="button"
                                className="category-button"
                                onClick={() => toggleFavorite(selectedEvent.id)}
                            >
                                {favorites.includes(selectedEvent.id)
                                    ? '♥ Odstrani iz priljubljenih'
                                    : '♡ Dodaj med priljubljene'}
                            </button>

                            <p className="event-description">
                                {selectedEvent.description}
                            </p>

                        </div>

                    </section>
                </div>
            )}

            {selectedPhoto && (
                <div className="event-overlay" onClick={() => setSelectedPhoto(null)}>
                    <section
                        className="event-modal photo-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedPhoto.title}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="close-modal"
                            aria-label="Zapri"
                            onClick={() => setSelectedPhoto(null)}
                        >
                            ×
                        </button>
                        <img src={selectedPhoto.image} alt={selectedPhoto.title} />
                        <div className="modal-content"><h2>{selectedPhoto.title}</h2></div>
                    </section>
                </div>
            )}

        </div>
    )
}

export default MainPage
