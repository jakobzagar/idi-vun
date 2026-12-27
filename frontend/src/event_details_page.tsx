import { useState } from 'react'
import './event_details_page.css'

type EventItem = {
    id: number
    name: string
    city: string
    category: string
    date: string
    dateTime: string
    time: string
    organizer: string
    description: string
    image: string
    latitude: number
    longitude: number
    rating?: number
    ratingCount?: number
}

type PhotoComment = {
    id: number
    author: string
    text: string
}

type PhotoItem = {
    id: number
    author: string
    date: string
    image: string
    description: string
    tags: string
    likes: number
    comments: PhotoComment[]
}

const EVENTS: EventItem[] = [
    {
        id: 1,
        name: 'Večer elektronske glasbe',
        city: 'Ljubljana',
        category: 'Glasba',
        date: '9. januar 2027',
        dateTime: '2027-01-09T21:00:00+01:00',
        time: '21:00',
        organizer: 'Demo organizator Ljubljana',
        description: 'Pridruži se večeru elektronske glasbe, izjemnih nastopov in odličnega vzdušja.',
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=85',
        latitude: 46.0569,
        longitude: 14.5058
    },
    {
        id: 2,
        name: 'Zimski koncert',
        city: 'Maribor',
        category: 'Glasba',
        date: '10. januar 2027',
        dateTime: '2027-01-10T19:00:00+01:00',
        time: '19:00',
        organizer: 'Demo organizator Maribor',
        description: 'Glasbeni večer z nastopi v živo.',
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200',
        latitude: 46.5547,
        longitude: 15.6459
    },
    {
        id: 3,
        name: 'Študentska zabava',
        city: 'Celje',
        category: 'Zabava',
        date: '15. januar 2027',
        dateTime: '2027-01-15T22:00:00+01:00',
        time: '22:00',
        organizer: 'Demo organizator Celje',
        description: 'Druženje študentov ob dobri glasbi.',
        image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200',
        latitude: 46.239,
        longitude: 15.2677
    },
    {
        id: 4,
        name: 'Kulturni večer',
        city: 'Koper',
        category: 'Kultura',
        date: '16. januar 2027',
        dateTime: '2027-01-16T18:00:00+01:00',
        time: '18:00',
        organizer: 'Demo organizator Koper',
        description: 'Večer kulture, umetnosti in druženja.',
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1200',
        latitude: 45.5481,
        longitude: 13.7302
    },
    {
        id: 5,
        name: 'Decembrski koncert',
        city: 'Maribor',
        category: 'Glasba',
        date: '19. december 2026',
        dateTime: '2026-12-19T21:00:00+01:00',
        time: '21:00',
        organizer: 'Demo organizator Maribor',
        description: 'Glasbeni večer z nastopi v živo in prazničnim vzdušjem.',
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200&q=85',
        latitude: 46.5547,
        longitude: 15.6459,
        rating: 4.8,
        ratingCount: 24
    }
]

const DEMO_PHOTOS: PhotoItem[] = [
    {
        id: 1,
        author: 'David',
        date: '19. december 2026',
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900',
        description: 'Noro vzdušje, odličen večer!',
        tags: '#glasba #maribor #idivun',
        likes: 24,
        comments: [
            { id: 1, author: 'Jakob', text: 'Vrhunsko!' },
            { id: 2, author: 'Urh', text: 'Super dogodek.' }
        ]
    },
    {
        id: 2,
        author: 'Jakob',
        date: '20. december 2026',
        image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900',
        description: 'Se vidimo na naslednjem koncertu!',
        tags: '#koncert #zabava',
        likes: 18,
        comments: [
            { id: 1, author: 'David', text: 'Naslednjič ponovimo!' }
        ]
    }
]

const FAVORITES_KEY = 'idi-vun-favorites'

function readFavorites(): number[] {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? '[]')

        return Array.isArray(saved)
            ? saved.filter((id): id is number => typeof id === 'number')
            : []
    } catch {
        return []
    }
}

// Kartica fotografije ima lastne všečke in komentarje.
function PhotoPost({ photo }: { photo: PhotoItem }) {
    const [liked, setLiked] = useState(false)
    const [comments, setComments] = useState(photo.comments)
    const [comment, setComment] = useState('')

    function addComment() {
        const text = comment.trim()

        if (!text) {
            return
        }

        setComments((previous) => [
            ...previous,
            { id: Date.now(), author: 'Ti', text }
        ])
        setComment('')
    }

    return (
        <article className="ed-post">
            <div className="ed-post-header">
                <span className="ed-avatar">{photo.author.charAt(0)}</span>
                <div>
                    <strong>{photo.author}</strong>
                    <small>{photo.date}</small>
                </div>
            </div>

            <img className="ed-post-image" src={photo.image} alt={photo.description} />

            <div className="ed-post-body">
                <div className="ed-post-actions">
                    <button
                        type="button"
                        className="ed-like"
                        aria-label={liked ? 'Odstrani všeček' : 'Všečkaj fotografijo'}
                        aria-pressed={liked}
                        onClick={() => setLiked(!liked)}
                    >
                        <span>{liked ? '♥' : '♡'}</span>
                        {photo.likes + (liked ? 1 : 0)}
                    </button>

                    <small>Število komentarjev: {comments.length}</small>
                </div>

                <p>{photo.description}</p>
                <p className="ed-tags">{photo.tags}</p>

                <div className="ed-comments">
                    {comments.map((item) => (
                        <p key={item.id}>
                            <strong>{item.author}</strong> {item.text}
                        </p>
                    ))}
                </div>

                <form
                    className="ed-comment-form"
                    onSubmit={(event) => {
                        event.preventDefault()
                        addComment()
                    }}
                >
                    <input
                        aria-label="Komentar"
                        placeholder="Napiši komentar ..."
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        required
                    />
                    <button type="submit" aria-label="Objavi komentar" disabled={!comment.trim()}>
                        ➤
                    </button>
                </form>
            </div>
        </article>
    )
}

// Začasni obrazec za prikaz objave brez povezave s strežnikom.
function PhotoUpload({
    eventName,
    onBack,
    onPublish
}: {
    eventName: string
    onBack: () => void
    onPublish: (photo: PhotoItem) => void
}) {
    const [file, setFile] = useState<File | null>(null)
    const [description, setDescription] = useState('')
    const [tags, setTags] = useState('')

    function publishPhoto() {
        if (!file || !file.type.startsWith('image/') || !description.trim()) {
            return
        }

        onPublish({
            id: Date.now(),
            author: 'Ti',
            date: 'Pravkar',
            image: URL.createObjectURL(file),
            description: description.trim(),
            tags: tags.trim(),
            likes: 0,
            comments: []
        })
    }

    return (
        <main className="ed-upload-page">
            <button type="button" className="ed-secondary" onClick={onBack}>
                ← Nazaj na dogodek
            </button>

            <h1>Objavi fotografijo</h1>
            <p className="ed-description">Deli svoje najljubše trenutke z dogodka.</p>

            <form
                className="ed-panel ed-upload-form"
                onSubmit={(event) => {
                    event.preventDefault()
                    publishPhoto()
                }}
            >
                <label className="ed-file-field">
                    Izberi fotografijo
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                        required
                    />
                </label>

                <label>
                    Dogodek
                    <input value={eventName} readOnly />
                </label>

                <label>
                    Opis fotografije
                    <textarea
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Opiši svoj utrinek ..."
                        rows={3}
                        required
                    />
                </label>

                <label>
                    Tagi
                    <input
                        value={tags}
                        onChange={(event) => setTags(event.target.value)}
                        placeholder="#glasba #maribor"
                    />
                </label>

                <button
                    className="ed-primary"
                    type="submit"
                    disabled={!file || !description.trim()}
                >
                    Objavi fotografijo
                </button>
                <small>Demonstracijska objava se ne naloži na strežnik.</small>
            </form>
        </main>
    )
}

export function EventDetailsPage() {
    const eventId = Number(window.location.pathname.split('/')[2])
    const event = EVENTS.find((item) => item.id === eventId)
    const [favorites, setFavorites] = useState<number[]>(readFavorites)
    const [currentTime] = useState(Date.now)
    const [attending, setAttending] = useState(false)
    const [uploadOpen, setUploadOpen] = useState(false)
    const [photos, setPhotos] = useState(
        () => eventId === 5 ? DEMO_PHOTOS : []
    )

    function toggleFavorite() {
        const updatedFavorites = favorites.includes(eventId)
            ? favorites.filter((id) => id !== eventId)
            : [...favorites, eventId]

        setFavorites(updatedFavorites)

        try {
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites))
        } catch {
            // Priljubljeni ostanejo v trenutni seji.
        }
    }

    function addPhoto(photo: PhotoItem) {
        setPhotos((previous) => [photo, ...previous])
        setUploadOpen(false)
    }

    if (!event) {
        return (
            <div className="event-details-page ed-not-found">
                <h1>Dogodek ni najden.</h1>
                <a href="/">Nazaj na glavno stran</a>
            </div>
        )
    }

    const isPastEvent = currentTime >= new Date(event.dateTime).getTime()

    return (
        <div className="event-details-page">
            <header className="ed-header">
                <a href="/" className="ed-logo">idi<span>-vun</span></a>

                <nav className="ed-nav">
                    <a href="/">Dogodki</a>
                    {isPastEvent && <a href="#event-photos" onClick={() => setUploadOpen(false)}>Galerija</a>}
                    <a href="/">Razišči</a>
                </nav>

                <a href="/login" className="ed-primary">Prijavi se</a>
            </header>

            {uploadOpen && isPastEvent ? (
                <PhotoUpload
                    eventName={event.name}
                    onBack={() => setUploadOpen(false)}
                    onPublish={addPhoto}
                />
            ) : (
                <main className="ed-container">
                    <div className="ed-demo-links">
                        <a className={!isPastEvent ? 'ed-selected' : ''} href="/event/1">
                            Prihajajoči dogodek
                        </a>
                        <a className={isPastEvent ? 'ed-selected' : ''} href="/event/5">
                            Pretekli dogodek
                        </a>
                    </div>

                    <a href="/" className="ed-back">← Nazaj na dogodke</a>

                    <section className="ed-hero">
                        <div className="ed-hero-image">
                            <img src={event.image} alt={event.name} />
                            <span className="ed-status">
                                ● {isPastEvent ? 'Zaključen dogodek' : 'Prihajajoči dogodek'}
                            </span>
                        </div>

                        <div className="ed-hero-info">
                            <span className="ed-tag">{event.category}</span>
                            <h1>{event.name}</h1>
                            <p className="ed-description">{event.city}, Slovenija</p>

                            <div className="ed-facts">
                                <div className="ed-fact">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <rect x="3" y="5" width="18" height="16" rx="3" />
                                        <path d="M7 3v5M17 3v5M3 11h18" />
                                    </svg>
                                    <div><small>Datum</small><strong>{event.date}</strong></div>
                                </div>

                                <div className="ed-fact">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M12 7v5l4 2" />
                                    </svg>
                                    <div><small>Začetek</small><strong>{event.time}</strong></div>
                                </div>

                                <div className="ed-fact">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z" />
                                        <circle cx="12" cy="10" r="2.5" />
                                    </svg>
                                    <div><small>Lokacija</small><strong>{event.city}</strong></div>
                                </div>

                                <div className="ed-fact">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M9 18V5l12-2v13" />
                                        <ellipse cx="6" cy="18" rx="3" ry="3" />
                                        <ellipse cx="18" cy="16" rx="3" ry="3" />
                                    </svg>
                                    <div><small>Kategorija</small><strong>{event.category}</strong></div>
                                </div>
                            </div>

                            <div className="ed-actions">
                                {isPastEvent ? (
                                    <div className="ed-rating">
                                        <strong>{event.rating?.toFixed(1).replace('.', ',') ?? '—'}</strong>
                                        <div>
                                            <span className="ed-stars">
                                                {event.rating ? '★★★★★' : '☆☆☆☆☆'}
                                            </span>
                                            <small>{event.ratingCount ?? 0} ocen udeležencev</small>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        className="ed-primary"
                                        aria-pressed={attending}
                                        onClick={() => setAttending(!attending)}
                                    >
                                        {attending ? '✓ Udeležba izbrana' : 'Udeležil se bom'}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    className="ed-save"
                                    aria-label={favorites.includes(eventId) ? 'Odstrani iz priljubljenih' : 'Shrani dogodek'}
                                    aria-pressed={favorites.includes(eventId)}
                                    onClick={toggleFavorite}
                                >
                                    {favorites.includes(eventId) ? '♥' : '♡'}
                                </button>
                            </div>
                        </div>
                    </section>

                    {!isPastEvent && (
                        <section className="ed-lower">
                            <div>
                                <h2>O dogodku</h2>
                                <p className="ed-description">{event.description}</p>
                            </div>

                            <div className="ed-panel">
                                <h2>Organizator</h2>
                                <div className="ed-person">
                                    <span className="ed-avatar">IV</span>
                                    <div>
                                        <strong>{event.organizer}</strong>
                                        <small>Organizator dogodka</small>
                                    </div>
                                </div>
                                <div className="ed-location">
                                    <span>Lokacija dogodka</span>
                                    <a
                                        href={`https://www.openstreetmap.org/?mlat=${event.latitude}&mlon=${event.longitude}#map=13/${event.latitude}/${event.longitude}`}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Prikaži zemljevid ↗
                                    </a>
                                </div>
                            </div>
                        </section>
                    )}

                    {isPastEvent && (
                        <section className="ed-gallery" id="event-photos">
                            <div className="ed-section-heading">
                                <div>
                                    <h2>Utrinki dogodka</h2>
                                    <small>Fotografije in spomini udeležencev</small>
                                </div>
                                <button
                                    type="button"
                                    className="ed-primary"
                                    onClick={() => setUploadOpen(true)}
                                >
                                    + Objavi fotografijo
                                </button>
                            </div>
                            {photos.length === 0 && <p className="ed-description">Fotografij še ni.</p>}
                            <div className="ed-posts">
                                {photos.map((photo) => <PhotoPost key={photo.id} photo={photo} />)}
                            </div>
                        </section>
                    )}

                    <footer className="ed-footer">© 2027 idi-vun · Demonstracijski podatki</footer>
                </main>
            )}
        </div>
    )
}

export default EventDetailsPage
