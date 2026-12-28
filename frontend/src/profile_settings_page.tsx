import { useState } from 'react'
import './profile_settings_page.css'

type SettingsTab = 'profile' | 'security' | 'notifications'

type ProfileData = {
    name: string
    username: string
    email: string
    bio: string
    avatar: string
}

type NotificationSettings = {
    followers: boolean
    interactions: boolean
    reminders: boolean
    recommendations: boolean
    email: boolean
}

type ProfileSettingsPageProps = {
    currentUserId: number | null
}

const DEMO_PROFILE: ProfileData = {
    name: 'David Motoh',
    username: 'david.motoh',
    email: 'david@example.com',
    bio: 'Vedno za dobro glasbo, nove dogodke in nepozabne trenutke.',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&h=300&fit=crop'
}

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
    followers: true,
    interactions: true,
    reminders: true,
    recommendations: false,
    email: false
}

const NOTIFICATION_OPTIONS: {
    key: keyof NotificationSettings
    label: string
    description: string
}[] = [
    {
        key: 'followers',
        label: 'Novi sledilci',
        description: 'Ko ti začne slediti nov uporabnik.'
    },
    {
        key: 'interactions',
        label: 'Všečki in komentarji',
        description: 'Odzivi na tvoje objave.'
    },
    {
        key: 'reminders',
        label: 'Prihajajoči dogodki',
        description: 'Opomniki za shranjene dogodke.'
    },
    {
        key: 'recommendations',
        label: 'Priporočeni dogodki',
        description: 'Predlogi novih dogodkov glede na zanimanja.'
    },
    {
        key: 'email',
        label: 'E-poštna obvestila',
        description: 'Obvestila prek elektronske pošte.'
    }
]

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function ProfileSettingsPage({ currentUserId }: ProfileSettingsPageProps) {
    const [activeTab, setActiveTab] = useState<SettingsTab>('profile')
    const [profile, setProfile] = useState(DEMO_PROFILE)
    const [savedProfile, setSavedProfile] = useState(DEMO_PROFILE)
    const [notifications, setNotifications] = useState(DEFAULT_NOTIFICATIONS)
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [repeatPassword, setRepeatPassword] = useState('')
    const [status, setStatus] = useState('')
    const [error, setError] = useState('')

    function clearMessages() {
        setStatus('')
        setError('')
    }

    function changeTab(tab: SettingsTab) {
        setActiveTab(tab)
        clearMessages()
    }

    function updateProfile<K extends keyof ProfileData>(key: K, value: ProfileData[K]) {
        setProfile((previous) => ({
            ...previous,
            [key]: value
        }))
        clearMessages()
    }

    function changePhoto(file?: File) {
        clearMessages()

        if (!file) {
            return
        }

        if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
            setError('Izberi sliko v formatu JPG, PNG ali WebP.')
            return
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setError('Slika ne sme biti večja od 5 MB.')
            return
        }

        // Slika se v demonstraciji prebere samo v brskalniku.
        const reader = new FileReader()

        reader.onload = () => {
            if (typeof reader.result === 'string') {
                updateProfile('avatar', reader.result)
            }
        }

        reader.onerror = () => setError('Slike ni bilo mogoče prebrati.')
        reader.readAsDataURL(file)
    }

    function saveProfile() {
        clearMessages()

        if (!profile.name.trim() || !profile.username.trim()) {
            setError('Ime in uporabniško ime sta obvezna.')
            return
        }

        if (!/^[a-zA-Z0-9._]{3,30}$/.test(profile.username)) {
            setError('Uporabniško ime naj vsebuje od 3 do 30 črk, številk, pik ali podčrtajev.')
            return
        }

        // Dejanski API za shranjevanje profila bo dodan pozneje.
        const updatedProfile = {
            ...profile,
            name: profile.name.trim(),
            email: profile.email.trim(),
            bio: profile.bio.trim()
        }

        setProfile(updatedProfile)
        setSavedProfile(updatedProfile)
        setStatus('Spremembe so shranjene v demonstraciji.')
    }

    function resetProfile() {
        setProfile(savedProfile)
        clearMessages()
    }

    function clearPasswords() {
        setCurrentPassword('')
        setNewPassword('')
        setRepeatPassword('')
    }

    function changePassword() {
        clearMessages()

        if (!currentPassword) {
            setError('Vnesi trenutno geslo.')
            return
        }

        if (newPassword.length < 8) {
            setError('Novo geslo mora vsebovati najmanj 8 znakov.')
            return
        }

        if (newPassword !== repeatPassword) {
            setError('Novi gesli se ne ujemata.')
            return
        }

        if (newPassword === currentPassword) {
            setError('Novo geslo mora biti drugačno od trenutnega.')
            return
        }

        // Gesel ne shranjujemo lokalno. Spremembo mora izvesti strežnik.
        clearPasswords()
        setStatus('Vnos je veljaven. Geslo še ni bilo spremenjeno (demo).')
    }

    function toggleNotification(key: keyof NotificationSettings) {
        setNotifications((previous) => ({
            ...previous,
            [key]: !previous[key]
        }))
        clearMessages()
    }

    function saveNotifications() {
        clearMessages()
        setStatus('Nastavitve obvestil so shranjene v demonstraciji.')
    }

    if (currentUserId === null) {
        return (
            <div className="settings-page settings-login-required">
                <h1>Za urejanje profila se prijavi.</h1>
                <a className="settings-primary" href="/login">Prijavi se</a>
            </div>
        )
    }

    return (
        <div className="settings-page">
            <header className="settings-header">
                <a className="settings-logo" href="/">idi<span>-vun</span></a>

                <nav className="settings-top-navigation">
                    <a href="/">Dogodki</a>
                    <a href="/#gallery">Galerija</a>
                    <a href="/">Razišči</a>
                    <a className="active" href={`/profile/${currentUserId}`}>Profil</a>
                </nav>

                <a href={`/profile/${currentUserId}`} aria-label="Moj profil">
                    <img className="settings-account" src={savedProfile.avatar} alt="" />
                </a>
            </header>

            <main className="settings-container">
                <h1>Nastavitve</h1>
                <p className="settings-description">Upravljaj svoj profil in uporabniški račun.</p>

                <div className="settings-layout">
                    <aside className="settings-sidebar">
                        <button
                            type="button"
                            className={activeTab === 'profile' ? 'settings-menu active' : 'settings-menu'}
                            onClick={() => changeTab('profile')}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="8" r="4" />
                                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                            </svg>
                            Uredi profil
                        </button>

                        <button
                            type="button"
                            className={activeTab === 'security' ? 'settings-menu active' : 'settings-menu'}
                            onClick={() => changeTab('security')}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <rect x="4" y="10" width="16" height="11" rx="3" />
                                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                            </svg>
                            Geslo in varnost
                        </button>

                        <button
                            type="button"
                            className={activeTab === 'notifications' ? 'settings-menu active' : 'settings-menu'}
                            onClick={() => changeTab('notifications')}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M18 8a6 6 0 0 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10M10 21h4" />
                            </svg>
                            Obvestila
                        </button>
                    </aside>

                    <section className="settings-panel">
                        {activeTab === 'profile' && (
                            <form onSubmit={(event) => {
                                event.preventDefault()
                                saveProfile()
                            }}>
                                <h2>Uredi profil</h2>
                                <p className="settings-description">
                                    Spremeni podatke, ki so prikazani na tvojem profilu.
                                </p>

                                <div className="settings-photo-row">
                                    <img
                                        className="settings-avatar"
                                        src={profile.avatar}
                                        alt="Profilna fotografija"
                                    />

                                    <div className="settings-photo-text">
                                        <strong>Profilna fotografija</strong>
                                        <p>JPG, PNG ali WebP · do 5 MB</p>
                                    </div>

                                    <label className="settings-secondary settings-upload">
                                        Spremeni sliko
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={(event) => {
                                                changePhoto(event.target.files?.[0])
                                                event.target.value = ''
                                            }}
                                        />
                                    </label>
                                </div>

                                <div className="settings-fields">
                                    <label className="settings-field">
                                        Ime in priimek
                                        <input
                                            value={profile.name}
                                            onChange={(event) => updateProfile('name', event.target.value)}
                                            required
                                        />
                                    </label>

                                    <label className="settings-field">
                                        Uporabniško ime
                                        <input
                                            value={profile.username}
                                            onChange={(event) => updateProfile('username', event.target.value)}
                                            maxLength={30}
                                            required
                                        />
                                    </label>

                                    <label className="settings-field settings-wide">
                                        E-poštni naslov
                                        <input
                                            type="email"
                                            value={profile.email}
                                            onChange={(event) => updateProfile('email', event.target.value)}
                                            required
                                        />
                                        <small>E-poštni naslov ni javno prikazan.</small>
                                    </label>

                                    <label className="settings-field settings-wide">
                                        Bio
                                        <textarea
                                            value={profile.bio}
                                            onChange={(event) => updateProfile('bio', event.target.value)}
                                            maxLength={300}
                                            rows={4}
                                        />
                                        <small className="settings-counter">{profile.bio.length} / 300</small>
                                    </label>
                                </div>

                                <div className="settings-actions">
                                    <button type="button" className="settings-cancel" onClick={resetProfile}>
                                        Prekliči
                                    </button>
                                    <button className="settings-primary" type="submit">Shrani spremembe</button>
                                </div>
                            </form>
                        )}

                        {activeTab === 'security' && (
                            <form onSubmit={(event) => {
                                event.preventDefault()
                                changePassword()
                            }}>
                                <h2>Geslo in varnost</h2>
                                <p className="settings-description">Spremeni geslo svojega uporabniškega računa.</p>

                                <div className="settings-fields">
                                    <label className="settings-field settings-wide">
                                        Trenutno geslo
                                        <input
                                            type="password"
                                            autoComplete="current-password"
                                            placeholder="Vnesi trenutno geslo"
                                            value={currentPassword}
                                            onChange={(event) => {
                                                setCurrentPassword(event.target.value)
                                                clearMessages()
                                            }}
                                            required
                                        />
                                    </label>

                                    <label className="settings-field settings-wide">
                                        Novo geslo
                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            placeholder="Vnesi novo geslo"
                                            value={newPassword}
                                            onChange={(event) => {
                                                setNewPassword(event.target.value)
                                                clearMessages()
                                            }}
                                            minLength={8}
                                            required
                                        />
                                        <small>Najmanj 8 znakov.</small>
                                    </label>

                                    <label className="settings-field settings-wide">
                                        Ponovi novo geslo
                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            placeholder="Ponovno vnesi geslo"
                                            value={repeatPassword}
                                            onChange={(event) => {
                                                setRepeatPassword(event.target.value)
                                                clearMessages()
                                            }}
                                            required
                                        />
                                    </label>
                                </div>

                                <div className="settings-actions">
                                    <button type="button" className="settings-cancel" onClick={() => {
                                        clearPasswords()
                                        clearMessages()
                                    }}>
                                        Prekliči
                                    </button>
                                    <button className="settings-primary" type="submit">Spremeni geslo</button>
                                </div>
                            </form>
                        )}

                        {activeTab === 'notifications' && (
                            <form onSubmit={(event) => {
                                event.preventDefault()
                                saveNotifications()
                            }}>
                                <h2>Obvestila</h2>
                                <p className="settings-description">Izberi, o čem želiš prejemati obvestila.</p>

                                <div className="settings-notifications">
                                    {NOTIFICATION_OPTIONS.map((option) => (
                                        <label className="settings-notification" key={option.key}>
                                            <span>
                                                <strong>{option.label}</strong>
                                                <small>{option.description}</small>
                                            </span>

                                            <span className="settings-toggle">
                                                <input
                                                    type="checkbox"
                                                    checked={notifications[option.key]}
                                                    onChange={() => toggleNotification(option.key)}
                                                />
                                                <span className="settings-track" />
                                            </span>
                                        </label>
                                    ))}
                                </div>

                                <div className="settings-actions">
                                    <button className="settings-primary" type="submit">Shrani nastavitve</button>
                                </div>
                            </form>
                        )}

                        {error && <p className="settings-error" role="alert">{error}</p>}
                        {status && <p className="settings-status" role="status">{status}</p>}
                    </section>
                </div>

                <footer className="settings-footer">© 2027 idi-vun · Demonstracijski podatki</footer>
            </main>
        </div>
    )
}

export default ProfileSettingsPage
