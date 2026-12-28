import { useEffect, useState, type FormEvent } from 'react'
import './create_event_page.css'

const HOME_URL = import.meta.env.BASE_URL
const MAX_PHOTO_SIZE = 5 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
// Za lokalni predogled uporabimo vzorčne oznake.
const TAGS = ['Koncert', 'Festival', 'Zabava', 'Kultura', 'Šport', 'Drugo']
const MAX_DESCRIPTION = 5000
const TIME_ZONE = 'Europe/Ljubljana'

const SYMBOLS = {
    sound: 'M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3',
    eye: 'M2 12Q12 -4 22 12Q12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    back: 'M20 12H4m7-7-7 7 7 7',
    calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    upload: 'M12 16V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    close: 'M6 6l12 12M6 18 18 6',
    check: 'M4 12l5 5L20 6',
}

function SymbolIcon({ name }: { name: keyof typeof SYMBOLS }) {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={SYMBOLS[name]} />
        </svg>
    )
}

// Tudi če je organizator v tujini, vnaša slovenski čas.
// V Sloveniji je odmik poleti +02:00, pozimi +01:00. Ob spomladanskem preskoku ura ne obstaja.
function getStartTime(date: string, time: string) {
    for (const offset of ['+02:00', '+01:00']) {
        const start = new Date(date + 'T' + time + ':00' + offset)
        const localTime = start.toLocaleTimeString('sl-SI', {
            timeZone: TIME_ZONE,
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        })
        if (localTime === time) return start
    }
    return null
}

type Photo = { file: File; url: string }

export function CreateEventPage() {
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [date, setDate] = useState('')
    const [time, setTime] = useState('')
    const [venue, setVenue] = useState('')
    const [city, setCity] = useState('')
    const [selectedTags, setSelectedTags] = useState<string[]>([])
    const [photos, setPhotos] = useState<Photo[]>([])
    const [photoError, setPhotoError] = useState('')
    const [error, setError] = useState('')
    const [checked, setChecked] = useState(false)

    useEffect(() => {
        document.documentElement.lang = 'sl'
        document.title = 'Nov dogodek · IDI-VUN'
    }, [])

    const location = [venue.trim(), city.trim()].filter(Boolean).join(', ')
    // Ta zapis datuma (LLLL-MM-DD) pričakuje vnosno polje type="date".
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: TIME_ZONE })
    const dateLabel = date ? new Date(date + 'T12:00').toLocaleDateString('sl-SI') : 'Datum'
    function clearValidation() {
        setError('')
        setChecked(false)
    }

    function toggleTag(tag: string) {
        clearValidation()
        if (selectedTags.includes(tag)) {
            setSelectedTags(selectedTags.filter((item) => item !== tag))
        } else {
            setSelectedTags([...selectedTags, tag])
        }
    }

    function addPhotos(files: FileList) {
        clearValidation()
        setPhotoError('')
        const nextPhotos = [...photos]
        for (const file of files) {
            if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_PHOTO_SIZE || !file.size) {
                setPhotoError('Datoteka ' + file.name + ' ni bila dodana. Izberi JPG, PNG ali WebP do 5 MB.')
                continue
            }
            const duplicate = nextPhotos.some(
                (photo) => photo.file.name === file.name && photo.file.size === file.size,
            )
            if (!duplicate) nextPhotos.push({ file, url: URL.createObjectURL(file) })
        }
        setPhotos(nextPhotos)
    }

    function removePhoto(photo: Photo) {
        clearValidation()
        URL.revokeObjectURL(photo.url)
        setPhotos(photos.filter((item) => item !== photo))
        setPhotoError('')
    }

    // Podatke samo preverimo. Obrazec ne pošilja zahtev na strežnik.
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        clearValidation()
        const start = getStartTime(date, time)
        if (!start || start.getTime() <= Date.now()) {
            setError('Izberi veljaven datum in uro v prihodnosti po slovenskem času.')
            return
        }
        setChecked(true)
    }

    return (
        <div className="event-editor">
            <header>
                <a className="editor-logo" href={HOME_URL}>
                    <SymbolIcon name="sound" />
                    IDI-<span>VUN</span>
                </a>
                <span className="editor-mode">Lokalni predogled</span>
            </header>
            <main>
                <a className="editor-back" href={HOME_URL}>
                    <SymbolIcon name="back" />
                    Nazaj na dogodke
                </a>
                <form onSubmit={handleSubmit} onChange={clearValidation}>
                    <fieldset className="event-info">
                        <h1>Nov dogodek</h1>
                        <label>
                            Ime dogodka
                            <input
                                required
                                pattern=".*\S.*"
                                maxLength={200}
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                placeholder="Npr. Poletna noč na Lentu"
                            />
                        </label>
                        <label>
                            Opis dogodka
                            <textarea
                                rows={4}
                                maxLength={MAX_DESCRIPTION}
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder="Kaj se bo dogajalo? Predstavi program, nastopajoče in druge pomembne informacije."
                            />
                            <small className="editor-count">
                                {description.length} / {MAX_DESCRIPTION}
                            </small>
                        </label>
                        <fieldset className="editor-tags">
                            <legend>Oznake</legend>
                            {TAGS.map((tag) => (
                                <button
                                    key={tag}
                                    type="button"
                                    aria-pressed={selectedTags.includes(tag)}
                                    onClick={() => toggleTag(tag)}
                                >
                                    {selectedTags.includes(tag) && <SymbolIcon name="check" />}
                                    {tag}
                                </button>
                            ))}
                        </fieldset>
                        <div className="editor-section">
                            <h2>Čas in lokacija</h2>
                            <small>Slovenski čas</small>
                        </div>
                        <div className="editor-row">
                            <label>
                                Datum
                                <input
                                    required
                                    type="date"
                                    min={today}
                                    max="2100-12-31"
                                    value={date}
                                    onChange={(event) => setDate(event.target.value)}
                                />
                            </label>
                            <label>
                                Ura začetka
                                <input
                                    required
                                    type="time"
                                    value={time}
                                    onChange={(event) => setTime(event.target.value)}
                                />
                            </label>
                        </div>
                        <div className="editor-row">
                            <label>
                                Prizorišče
                                <input
                                    required
                                    pattern=".*\S.*"
                                    maxLength={200}
                                    value={venue}
                                    placeholder="Npr. Glavni oder"
                                    onChange={(event) => setVenue(event.target.value)}
                                />
                            </label>
                            <label>
                                Kraj
                                <input
                                    required
                                    pattern=".*\S.*"
                                    maxLength={200}
                                    value={city}
                                    placeholder="Npr. Maribor"
                                    onChange={(event) => setCity(event.target.value)}
                                />
                            </label>
                        </div>
                        <label>
                            Naslov (neobvezno)
                            <input name="address" maxLength={200} placeholder="Ulica in hišna številka" />
                        </label>
                    </fieldset>

                    <aside>
                        <h2>
                            <SymbolIcon name="eye" />
                            Predogled
                        </h2>
                        <article className="event-preview">
                            {photos.length > 0 && <img src={photos[0].url} alt="" />}
                            <div>
                                <div className="preview-tags">
                                    {selectedTags.map((tag) => (
                                        <span key={tag}>{tag}</span>
                                    ))}
                                </div>
                                <h3>{title.trim() || 'Ime dogodka'}</h3>
                                <p>
                                    <SymbolIcon name="calendar" />
                                    {dateLabel} · {time || 'Ura'}
                                </p>
                                <p>
                                    <SymbolIcon name="pin" />
                                    {location || 'Prizorišče, kraj'}
                                </p>
                            </div>
                        </article>
                        <fieldset className="editor-photos">
                            <legend>Fotografije</legend>
                            <label
                                className="editor-upload"
                                onDragOver={(event) => event.preventDefault()}
                                onDrop={(event) => {
                                    event.preventDefault()
                                    addPhotos(event.dataTransfer.files)
                                }}
                            >
                                <SymbolIcon name="upload" />
                                <span>
                                    <strong>Izberi slike</strong> ali jih povleci sem
                                </span>
                                <small>JPG, PNG ali WebP · do 5 MB na sliko</small>
                                <input
                                    type="file"
                                    multiple
                                    accept={IMAGE_TYPES.join(',')}
                                    aria-label="Izberi slike"
                                    onChange={(event) => {
                                        if (event.target.files) addPhotos(event.target.files)
                                        event.target.value = ''
                                    }}
                                />
                            </label>
                            {photos.length > 0 && (
                                <div className="editor-thumbs">
                                    {photos.map((photo) => (
                                        <button
                                            key={photo.url}
                                            type="button"
                                            onClick={() => removePhoto(photo)}
                                            aria-label={'Odstrani ' + photo.file.name}
                                        >
                                            <img src={photo.url} alt="" />
                                            <SymbolIcon name="close" />
                                        </button>
                                    ))}
                                </div>
                            )}
                            {photoError && <p role="alert">{photoError}</p>}
                        </fieldset>
                        {error && <p role="alert">{error}</p>}
                        <button className="editor-submit" type="submit">
                            <SymbolIcon name="check" />
                            Preveri podatke
                        </button>
                        <small className="editor-note" role="status">
                            {checked && <strong>Podatki so veljavni. </strong>}
                            Dogodek in slike se ne shranijo ali objavijo.
                        </small>
                    </aside>
                </form>
            </main>
        </div>
    )
}
