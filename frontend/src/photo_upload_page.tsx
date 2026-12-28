import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import './photo_upload_page.css'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Demonstracijski dogodki do povezave z API-jem.
const EVENTS = [
    { id: 1, name: 'Večer elektronske glasbe – Ljubljana' },
    { id: 2, name: 'Zimski koncert – Maribor' },
    { id: 3, name: 'Študentska zabava – Celje' },
]

export function PhotoUploadPage() {
    const [photo, setPhoto] = useState<{
        file: File
        url: string
    } | null>(null)

    const [eventId, setEventId] = useState('')
    const [description, setDescription] = useState('')
    const [tag, setTag] = useState('')
    const [tags, setTags] = useState<string[]>([])
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [isDragging, setIsDragging] = useState(false)

    const fileInput = useRef<HTMLInputElement>(null)

    // Sprostimo pomnilnik po odstranitvi fotografije.
    useEffect(() => {
        return () => {
            if (photo) {
                URL.revokeObjectURL(photo.url)
            }
        }
    }, [photo])

    function selectPhoto(file: File | undefined) {
        if (!file) return

        setError('')
        setSuccess('')

        if (!ALLOWED_TYPES.includes(file.type)) {
            setError('Dovoljeni formati so JPG, PNG in WebP.')
            return
        }

        if (file.size > MAX_FILE_SIZE) {
            setError('Fotografija ne sme biti večja od 5 MB.')
            return
        }

        setPhoto({
            file,
            url: URL.createObjectURL(file),
        })
    }

    function removePhoto() {
        setPhoto(null)
        setSuccess('')

        if (fileInput.current) {
            fileInput.current.value = ''
        }
    }

    function addTag() {
        const newTag = tag.trim()
            .replace(/^#+/, '')
            .replace(/\s+/g, '-')
            .toLowerCase()

        if (!newTag || tags.includes(newTag)) return

        if (tags.length >= 10) {
            setError('Dodaš lahko največ 10 oznak.')
            return
        }

        setTags([...tags, newTag])
        setTag('')
        setError('')
    }

    function removeTag(selectedTag: string) {
        setTags(tags.filter((item) => item !== selectedTag))
    }

    function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault()

        setError('')
        setSuccess('')

        if (!photo) {
            setError('Izberi fotografijo.')
            return
        }

        if (!eventId) {
            setError('Izberi dogodek.')
            return
        }

        // Po povezavi z backendom tukaj pošljemo podatke na API.
        setSuccess('Podatki so pravilno izpolnjeni in pripravljeni za objavo.')
    }

    return (
        <div className="photo-upload-page">
            <header className="photo-upload-header">
                <a href="/" className="photo-upload-logo">
                    idi-<span>vun</span>
                </a>
            </header>

            <main className="photo-upload-container">
                <a href="/" className="photo-upload-back">
                    ← Nazaj na dogodke
                </a>

                <div className="photo-upload-heading">
                    <h1>
                        Objavi fotografijo<span>.</span>
                    </h1>

                    <p>Deli svoje najljubše trenutke z dogodkov.</p>
                </div>

                <form
                    className="photo-upload-layout"
                    onSubmit={handleSubmit}
                >
                    <section className="photo-upload-panel">
                        <h2>Fotografija</h2>

                        <div
                            className={`photo-upload-area ${
                                isDragging ? 'dragging' : ''
                            }`}
                            onDragOver={(event) => {
                                event.preventDefault()
                                setIsDragging(true)
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(event) => {
                                event.preventDefault()
                                setIsDragging(false)
                                selectPhoto(event.dataTransfer.files[0])
                            }}
                        >
                            {photo ? (
                                <img
                                    className="photo-upload-preview"
                                    src={photo.url}
                                    alt="Predogled fotografije"
                                />
                            ) : (
                                <>
                                    <div className="photo-upload-icon">
                                        ↑
                                    </div>

                                    <h3>Povleci fotografijo sem</h3>

                                    <p>ali jo izberi iz svoje naprave</p>

                                    <button
                                        type="button"
                                        className="photo-upload-select"
                                        onClick={() => fileInput.current?.click()}
                                    >
                                        Izberi fotografijo
                                    </button>

                                    <small>JPG, PNG ali WebP · do 5 MB</small>
                                </>
                            )}

                            <input
                                ref={fileInput}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                hidden
                                onChange={(event) =>
                                    selectPhoto(event.target.files?.[0])
                                }
                            />
                        </div>

                        <div className="photo-upload-file-info">
                            <span>
                                {photo
                                    ? photo.file.name
                                    : 'Nobena fotografija ni izbrana'}
                            </span>

                            {photo && (
                                <button
                                    type="button"
                                    onClick={removePhoto}
                                >
                                    Odstrani ×
                                </button>
                            )}
                        </div>
                    </section>

                    <section className="photo-upload-panel">
                        <h2>Podrobnosti objave</h2>

                        <div className="photo-upload-field">
                            <label htmlFor="photo-event">Dogodek</label>

                            <select
                                id="photo-event"
                                value={eventId}
                                onChange={(event) =>
                                    setEventId(event.target.value)
                                }
                            >
                                <option value="">
                                    Izberi pretekli dogodek
                                </option>

                                {EVENTS.map((event) => (
                                    <option key={event.id} value={event.id}>
                                        {event.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="photo-upload-field">
                            <div className="photo-upload-field-heading">
                                <label htmlFor="photo-description">
                                    Opis fotografije
                                </label>

                                <small>{description.length} / 500</small>
                            </div>

                            <textarea
                                id="photo-description"
                                placeholder="Opiši svoj trenutek ..."
                                maxLength={500}
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                            />
                        </div>

                        <div className="photo-upload-field">
                            <div className="photo-upload-field-heading">
                                <label htmlFor="photo-tag">Oznake</label>
                                <small>Neobvezno</small>
                            </div>

                            <div className="photo-upload-tag-input">
                                <input
                                    id="photo-tag"
                                    placeholder="Dodaj oznako"
                                    maxLength={30}
                                    value={tag}
                                    onChange={(event) =>
                                        setTag(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            event.preventDefault()
                                            addTag()
                                        }
                                    }}
                                />

                                <button
                                    type="button"
                                    aria-label="Dodaj oznako"
                                    onClick={addTag}
                                >
                                    +
                                </button>
                            </div>

                            <div className="photo-upload-tags">
                                {tags.map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => removeTag(item)}
                                        aria-label={`Odstrani oznako ${item}`}
                                    >
                                        #{item} ×
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="photo-upload-actions">
                            <button
                                type="submit"
                                className="photo-upload-submit"
                            >
                                Objavi fotografijo
                            </button>

                            {error && (
                                <p role="alert" className="photo-upload-error">
                                    {error}
                                </p>
                            )}

                            {success && (
                                <p role="status" className="photo-upload-success">
                                    {success}
                                </p>
                            )}
                        </div>
                    </section>
                </form>
            </main>
        </div>
    )
}