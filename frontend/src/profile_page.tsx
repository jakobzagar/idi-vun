import { useState } from 'react'
import './profile_page.css'
import { PostActions, type Post, type PostChanges } from './edit_post_modal'

type Photo = {
    id: number
    image: string
    description: string
    tags?: string[]
    likes: number
    comments: number
}

type ProfileEvent = {
    id: number
    name: string
    city: string
    date: string
    image: string
}

type Person = {
    id: number
    name: string
    username: string
}

type Profile = Person & {
    bio: string
    avatar: string
    followers: Person[]
    following: Person[]
    photos: Photo[]
    attendedEvents: ProfileEvent[]
}

type ProfilePageProps = {
    currentUserId: number | null
}

type ProfileTab = 'photos' | 'attended' | 'saved'
type Dialog = 'edit' | 'followers' | 'following' | 'photo' | 'event' | null

const PEOPLE: Person[] = [
    { id: 1, name: 'David Motoh', username: 'david.motoh' },
    { id: 2, name: 'Jakob Rozman', username: 'jakob.rozman' }
]

const PHOTOS: Photo[] = [
    {
        id: 1,
        image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900',
        description: 'Večer elektronske glasbe',
        tags: ['koncert', 'glasba'],
        likes: 24,
        comments: 3
    },
    {
        id: 2,
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900',
        description: 'Zimski koncert',
        likes: 38,
        comments: 5
    },
    {
        id: 3,
        image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900',
        description: 'Utrinki s festivala',
        likes: 19,
        comments: 2
    },
    {
        id: 4,
        image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=900',
        description: 'Glasba v živo',
        likes: 27,
        comments: 1
    },
    {
        id: 5,
        image: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=900',
        description: 'Večer na prostem',
        likes: 45,
        comments: 4
    },
    {
        id: 6,
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900',
        description: 'Študentska zabava',
        likes: 31,
        comments: 6
    }
]

const EVENTS: ProfileEvent[] = [
    {
        id: 1,
        name: 'Večer elektronske glasbe',
        city: 'Ljubljana',
        date: '9. januar 2027',
        image: PHOTOS[0].image
    },
    {
        id: 2,
        name: 'Zimski koncert',
        city: 'Maribor',
        date: '10. januar 2027',
        image: PHOTOS[1].image
    },
    {
        id: 3,
        name: 'Študentska zabava',
        city: 'Celje',
        date: '15. januar 2027',
        image: PHOTOS[2].image
    },
    {
        id: 4,
        name: 'Kulturni večer',
        city: 'Koper',
        date: '16. januar 2027',
        image: PHOTOS[4].image
    },
    {
        id: 5,
        name: 'Decembrski koncert',
        city: 'Maribor',
        date: '19. december 2026',
        image: PHOTOS[3].image
    }
]

const PROFILES: Profile[] = [
    {
        ...PEOPLE[0],
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&h=400&fit=crop',
        bio: 'Vedno za dobro glasbo, nove dogodke in nepozabne trenutke.',
        followers: [PEOPLE[1]],
        following: [],
        photos: PHOTOS,
        attendedEvents: [EVENTS[4]]
    },
    {
        ...PEOPLE[1],
        avatar: 'https://images.unsplash.com/photo-1506794778202-cbf60683b1bc?w=400&h=400&fit=crop',
        bio: 'Rad odkrivam nove dogodke in dobre koncerte.',
        followers: [],
        following: [PEOPLE[0]],
        photos: PHOTOS.slice(2, 5),
        attendedEvents: [EVENTS[4]]
    }
]

// Uporabimo enak ključ za priljubljene kot na glavni strani.
function readSavedEvents(): ProfileEvent[] {
    try {
        const ids: unknown = JSON.parse(localStorage.getItem('idi-vun-favorites') ?? '[]')

        return Array.isArray(ids)
            ? EVENTS.filter((event) => ids.includes(event.id))
            : []
    } catch {
        return []
    }
}

export function ProfilePage({ currentUserId }: ProfilePageProps) {
    const requestedId = window.location.pathname.split('/')[2]
    const profileId = requestedId ? Number(requestedId) : currentUserId
    const initialProfile = PROFILES.find((item) => item.id === profileId)
    const currentUser = PEOPLE.find((person) => person.id === currentUserId)

    const [profile, setProfile] = useState(initialProfile)
    const [activeTab, setActiveTab] = useState<ProfileTab>('photos')
    const [dialog, setDialog] = useState<Dialog>(null)
    const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null)
    const [selectedEvent, setSelectedEvent] = useState<ProfileEvent | null>(null)
    const [likedPhotos, setLikedPhotos] = useState<number[]>([])
    const [savedEvents] = useState(readSavedEvents)

    const [name, setName] = useState(initialProfile?.name ?? '')
    const [username, setUsername] = useState(initialProfile?.username ?? '')
    const [bio, setBio] = useState(initialProfile?.bio ?? '')

    // Lastništvo profila določimo s primerjavo ID-jev.
    const isOwnProfile = currentUserId !== null && currentUserId === profileId
    const isFollowing = profile?.followers.some((person) => person.id === currentUserId) ?? false

    function toggleFollow() {
        if (!currentUser || isOwnProfile) {
            return
        }

        setProfile((previous) => {
            if (!previous) {
                return previous
            }

            const alreadyFollowing = previous.followers.some((person) => person.id === currentUserId)

            return {
                ...previous,
                followers: alreadyFollowing
                    ? previous.followers.filter((person) => person.id !== currentUserId)
                    : [...previous.followers, currentUser]
            }
        })
    }

    function saveProfile() {
        if (!isOwnProfile || !name.trim() || !username.trim()) {
            return
        }

        setProfile((previous) => previous ? {
            ...previous,
            name: name.trim(),
            username: username.trim(),
            bio: bio.trim()
        } : previous)

        setDialog(null)
    }

    function togglePhotoLike(photoId: number) {
        setLikedPhotos((previous) => previous.includes(photoId)
            ? previous.filter((id) => id !== photoId)
            : [...previous, photoId])
    }

    // Spremembe za zdaj shranimo samo v lokalno stanje profila.
    function savePhoto(photoId: Post['id'], changes: PostChanges) {
        if (!isOwnProfile) return

        setProfile((previous) => previous ? {
            ...previous,
            photos: previous.photos.map((photo) =>
                photo.id === photoId ? { ...photo, ...changes } : photo
            )
        } : previous)

        setSelectedPhoto((previous) =>
            previous?.id === photoId ? { ...previous, ...changes } : previous
        )
    }

    function deletePhoto(photoId: Post['id']) {
        if (!isOwnProfile) return

        setProfile((previous) => previous ? {
            ...previous,
            photos: previous.photos.filter((photo) => photo.id !== photoId)
        } : previous)

        setLikedPhotos((previous) => previous.filter((id) => id !== photoId))
        setSelectedPhoto((previous) => previous?.id === photoId ? null : previous)
    }

    if (!profile) {
        return (
            <div className="profile-page profile-not-found">
                <h1>Profil ni najden.</h1>
                <a href="/">Nazaj na glavno stran</a>
            </div>
        )
    }

    const displayedEvents = activeTab === 'saved' && isOwnProfile
        ? savedEvents
        : profile.attendedEvents

    const dialogTitle = {
        edit: 'Uredi profil',
        followers: 'Sledilci',
        following: 'Sledi',
        photo: 'Fotografija',
        event: 'Dogodek'
    }

    return (
        <div className="profile-page">
            <header className="profile-header">
                <a href="/" className="profile-logo">
                    idi<span>-vun</span>
                </a>

                <nav className="profile-navigation">
                    <a href="/">Dogodki</a>
                    <a href="/#gallery">Galerija</a>
                    <a href="/">Razišči</a>
                    {currentUserId !== null && <a href={`/profile/${currentUserId}`}>Profil</a>}
                </nav>

                {currentUserId === null ? (
                    <a href="/login" className="profile-action">Prijavi se</a>
                ) : (
                    <a
                        href={`/profile/${currentUserId}`}
                        className="profile-account"
                        aria-label="Moj profil"
                    >
                        {currentUser?.name.charAt(0) ?? 'P'}
                    </a>
                )}
            </header>

            <main className="profile-container">
                <section className="profile-summary">
                    <img
                        src={profile.avatar}
                        className="profile-avatar"
                        alt={`Profilna fotografija: ${profile.name}`}
                    />

                    <div className="profile-information">
                        <div className="profile-top">
                            <h1>{profile.username}</h1>

                            {isOwnProfile ? (
                                <button
                                    type="button"
                                    className="profile-action"
                                    onClick={() => setDialog('edit')}
                                >
                                    Uredi profil
                                </button>
                            ) : currentUserId !== null ? (
                                <button
                                    type="button"
                                    className="profile-action"
                                    aria-pressed={isFollowing}
                                    onClick={toggleFollow}
                                >
                                    {isFollowing ? '✓ Slediš' : 'Sledi'}
                                </button>
                            ) : (
                                <a href="/login" className="profile-action">Prijavi se za sledenje</a>
                            )}
                        </div>

                        <div className="profile-stats">
                            <button
                                type="button"
                                onClick={() => setActiveTab('photos')}
                            >
                                <strong>{profile.photos.length}</strong> objav
                            </button>

                            <button
                                type="button"
                                onClick={() => setDialog('followers')}
                            >
                                <strong>{profile.followers.length}</strong> sledilcev
                            </button>

                            <button
                                type="button"
                                onClick={() => setDialog('following')}
                            >
                                <strong>{profile.following.length}</strong> sledi
                            </button>
                        </div>

                        <h2 className="profile-name">{profile.name}</h2>
                        <p className="profile-bio">{profile.bio}</p>
                    </div>
                </section>

                <nav className="profile-tabs" aria-label="Vsebina profila">
                    <button
                        type="button"
                        className={activeTab === 'photos' ? 'selected' : ''}
                        onClick={() => setActiveTab('photos')}
                    >
                        ▦ Objave
                    </button>

                    <button
                        type="button"
                        className={activeTab === 'attended' ? 'selected' : ''}
                        onClick={() => setActiveTab('attended')}
                    >
                        Obiskani dogodki
                    </button>

                    {isOwnProfile && (
                        <button
                            type="button"
                            className={activeTab === 'saved' ? 'selected' : ''}
                            onClick={() => setActiveTab('saved')}
                        >
                            ♡ Shranjeni dogodki
                        </button>
                    )}
                </nav>

                <section className="profile-content">
                    <div className="profile-section-heading">
                        <h2>
                            {activeTab === 'photos'
                                ? 'Objavljene fotografije'
                                : activeTab === 'attended'
                                    ? 'Obiskani dogodki'
                                    : 'Shranjeni dogodki'}
                        </h2>
                        <span>
                            {activeTab === 'photos'
                                ? profile.photos.length
                                : displayedEvents.length} rezultatov
                        </span>
                    </div>

                    <div className="profile-grid">
                        {activeTab === 'photos' ? profile.photos.map((photo) => (
                            <div key={photo.id} className="profile-photo-wrapper">
                                <button
                                    type="button"
                                    className="profile-photo"
                                    onClick={() => {
                                        setSelectedPhoto(photo)
                                        setDialog('photo')
                                    }}
                                >
                                    <img src={photo.image} alt={photo.description} />
                                    <div className="profile-photo-information">
                                        <span>♡ {photo.likes + (likedPhotos.includes(photo.id) ? 1 : 0)}</span>
                                        <span>▤ {photo.comments}</span>
                                    </div>
                                </button>

                                <PostActions
                                    post={{
                                        id: photo.id,
                                        authorId: profile.id,
                                        imageUrl: photo.image,
                                        description: photo.description,
                                        tags: photo.tags ?? [],
                                    }}
                                    currentUserId={currentUserId}
                                    onSave={savePhoto}
                                    onDelete={deletePhoto}
                                />
                            </div>
                        )) : displayedEvents.map((event) => (
                            <button
                                type="button"
                                key={event.id}
                                className="profile-event"
                                onClick={() => {
                                    setSelectedEvent(event)
                                    setDialog('event')
                                }}
                            >
                                <img src={event.image} alt="" />
                                <div className="profile-event-information">
                                    <strong>{event.name}</strong>
                                    <p>{event.city}</p>
                                    <p>{event.date}</p>
                                </div>
                            </button>
                        ))}
                    </div>

                    {activeTab === 'photos' && profile.photos.length === 0 && (
                        <p className="profile-empty">Objav še ni.</p>
                    )}

                    {activeTab !== 'photos' && displayedEvents.length === 0 && (
                        <p className="profile-empty">Trenutno ni dogodkov.</p>
                    )}
                </section>

                <footer className="profile-footer">© 2027 idi-vun · Demonstracijski profil</footer>
            </main>

            {dialog && (
                <div className="profile-overlay" onClick={() => setDialog(null)}>
                    <section
                        className="profile-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-label={dialogTitle[dialog]}
                        onClick={(event) => event.stopPropagation()}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape') {
                                setDialog(null)
                            }
                        }}
                    >
                        <div className="profile-dialog-header">
                            <h2>{dialogTitle[dialog]}</h2>
                            <button
                                type="button"
                                className="profile-close"
                                aria-label="Zapri"
                                onClick={() => setDialog(null)}
                            >
                                ×
                            </button>
                        </div>

                        {dialog === 'edit' && isOwnProfile && (
                            <form
                                className="profile-edit-form"
                                onSubmit={(event) => {
                                    event.preventDefault()
                                    saveProfile()
                                }}
                            >
                                <label>
                                    Uporabniško ime
                                    <input
                                        value={username}
                                        onChange={(event) => setUsername(event.target.value)}
                                        required
                                    />
                                </label>

                                <label>
                                    Ime in priimek
                                    <input
                                        value={name}
                                        onChange={(event) => setName(event.target.value)}
                                        required
                                    />
                                </label>

                                <label>
                                    Bio
                                    <textarea
                                        value={bio}
                                        onChange={(event) => setBio(event.target.value)}
                                        rows={3}
                                    />
                                </label>

                                <button type="submit" className="profile-action">Shrani spremembe</button>
                            </form>
                        )}

                        {(dialog === 'followers' || dialog === 'following') && (
                            <div>
                                {(dialog === 'followers' ? profile.followers : profile.following).map((person) => (
                                    <a className="profile-person" key={person.id} href={`/profile/${person.id}`}>
                                        <span className="profile-person-avatar">{person.name.charAt(0)}</span>
                                        <div>
                                            <strong>{person.name}</strong>
                                            <small>@{person.username}</small>
                                        </div>
                                    </a>
                                ))}

                                {(dialog === 'followers' ? profile.followers : profile.following).length === 0 && (
                                    <p className="profile-empty">Ni uporabnikov.</p>
                                )}
                            </div>
                        )}

                        {dialog === 'photo' && selectedPhoto && (
                            <div className="profile-dialog-photo">
                                <img src={selectedPhoto.image} alt={selectedPhoto.description} />
                                <p>{selectedPhoto.description}</p>

                                {selectedPhoto.tags && selectedPhoto.tags.length > 0 && (
                                    <p className="profile-photo-tags">
                                        {selectedPhoto.tags.map((tag) => `#${tag}`).join(' ')}
                                    </p>
                                )}

                                <button
                                    type="button"
                                    className="profile-action"
                                    aria-pressed={likedPhotos.includes(selectedPhoto.id)}
                                    onClick={() => togglePhotoLike(selectedPhoto.id)}
                                >
                                    {likedPhotos.includes(selectedPhoto.id) ? '♥' : '♡'}{' '}
                                    {selectedPhoto.likes + (likedPhotos.includes(selectedPhoto.id) ? 1 : 0)}
                                </button>
                            </div>
                        )}

                        {dialog === 'event' && selectedEvent && (
                            <div className="profile-dialog-photo">
                                <img src={selectedEvent.image} alt="" />
                                <h3>{selectedEvent.name}</h3>
                                <p>{selectedEvent.city} · {selectedEvent.date}</p>
                            </div>
                        )}
                    </section>
                </div>
            )}
        </div>
    )
}

export default ProfilePage
