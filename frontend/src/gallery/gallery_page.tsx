import { useRef, useState, type FormEvent } from 'react'
import { createCommentSchema } from '@idi-vun/shared'
import { GALLERY_EVENTS, GALLERY_PHOTOS, type GalleryComment, type GalleryPhoto } from './gallery_data'
import './gallery_page.css'

const ICONS = {
    sound: 'M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3',
    heart: 'M20.8 4.7a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 21l8.8-8.4a5.6 5.6 0 0 0 0-7.9Z',
    comment: 'M21 11.6a9 9 0 0 1-13.3 7.9L3 21l1.5-4.9A9 9 0 1 1 21 11.6Z',
    shuffle:
        'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2.4 0 3.8-2 4.6-3.2M14.4 9.2C16 6.7 17 6 19 6h2m-3-3 3 3-3 3',
    calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M7 3v4m10-4v4M3 10h18',
    arrow: 'M5 19 19 5M6 5h13v13',
    close: 'M6 6l12 12M6 18 18 6',
    send: 'M22 2 2 10l9 3 3 9 8-20ZM11 13 22 2',
}

function Icon({ name }: { name: keyof typeof ICONS }) {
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
            <path d={ICONS[name]} />
        </svg>
    )
}

// Premešamo kopijo seznama. Vsaka fotografija se pokaže samo enkrat.
function shufflePhotos(photos: GalleryPhoto[]) {
    const shuffled = [...photos]
    for (let index = shuffled.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1))
        const current = shuffled[index]
        shuffled[index] = shuffled[randomIndex]
        shuffled[randomIndex] = current
    }
    return shuffled
}

function Avatar({ user }: { user: GalleryComment['user'] }) {
    if (user.avatarUrl) return <img className="gallery-avatar" src={user.avatarUrl} alt="" />
    return (
        <span className="gallery-avatar" aria-hidden="true">
            {user.username[0]}
        </span>
    )
}

function CommentRow({ comment, onReply }: { comment: GalleryComment; onReply: () => void }) {
    const [liked, setLiked] = useState(false)
    const totalLikes = comment.likeCount + Number(liked)
    return (
        <li>
            <Avatar user={comment.user} />
            <div>
                <strong>{comment.user.username}</strong>
                <p>{comment.content}</p>
                <button type="button" className="gallery-reply" onClick={onReply}>
                    Odgovori
                </button>
            </div>
            <button
                type="button"
                className="gallery-like"
                aria-pressed={liked}
                aria-label={(liked ? 'Odstrani všeček s komentarja' : 'Všečkaj komentar') + ' (' + totalLikes + ')'}
                onClick={() => setLiked(!liked)}
            >
                <Icon name="heart" />
                {totalLikes}
            </button>
        </li>
    )
}

function GalleryPost({ photo }: { photo: GalleryPhoto }) {
    const [liked, setLiked] = useState(false)
    const totalLikes = photo.likeCount + Number(liked)
    const [comments, setComments] = useState(photo.comments)
    const [draft, setDraft] = useState('')
    const [error, setError] = useState('')
    const dialog = useRef<HTMLDialogElement>(null)
    const input = useRef<HTMLTextAreaElement>(null)
    const list = useRef<HTMLUListElement>(null)
    const event = GALLERY_EVENTS.find((item) => item.id === photo.eventId)
    if (!event) return null

    function replyTo(username: string) {
        setDraft('@' + username + ' ' + draft.replace(/^@\w+ /, ''))
        setError('')
        input.current?.focus()
    }

    function addComment(submit: FormEvent<HTMLFormElement>) {
        submit.preventDefault()
        const result = createCommentSchema.safeParse({ content: draft })
        if (!result.success) {
            setError('Vnesi komentar z največ 1000 znaki.')
            input.current?.focus()
            return
        }

        const comment: GalleryComment = {
            id: Date.now(),
            user: { id: 0, username: 'Ti', avatarUrl: null },
            content: result.data.content,
            likeCount: 0,
        }
        setComments([comment, ...comments])
        setDraft('')
        setError('')
        list.current?.scrollTo(0, 0)
    }

    const author = (
        <div className="gallery-author">
            <Avatar user={photo.user} />
            <div>
                <strong>{photo.user.username}</strong>
                <small>{event.location.city}</small>
            </div>
            <time dateTime={photo.createdAt}>{new Date(photo.createdAt).toLocaleDateString('sl-SI')}</time>
        </div>
    )

    const likeButton = (
        <button
            type="button"
            className="gallery-like"
            aria-pressed={liked}
            aria-label={(liked ? 'Odstrani všeček s fotografije' : 'Všečkaj fotografijo') + ' (' + totalLikes + ')'}
            onClick={() => setLiked(!liked)}
        >
            <Icon name="heart" />
            {totalLikes}
        </button>
    )

    const eventLink = (
        <a className="gallery-event" href={'/event/' + photo.eventId}>
            <Icon name="calendar" />
            {event.title}
            <Icon name="arrow" />
        </a>
    )

    return (
        <article className="gallery-post" aria-label={'Objava uporabnika ' + photo.user.username}>
            {author}
            <button
                type="button"
                className="gallery-image"
                aria-label={'Povečaj fotografijo: ' + photo.alt}
                onClick={() => dialog.current?.showModal()}
            >
                <img src={photo.imageUrl} alt={photo.alt} loading="lazy" />
            </button>
            <div className="gallery-content">
                <div className="gallery-actions">
                    {likeButton}
                    <button
                        type="button"
                        aria-label={'Poglej komentarje (' + comments.length + ')'}
                        onClick={() => dialog.current?.showModal()}
                    >
                        <Icon name="comment" />
                        {comments.length}
                    </button>
                </div>
                <p>{photo.caption}</p>
                {eventLink}
            </div>

            <dialog
                ref={dialog}
                className="gallery-dialog"
                aria-label={'Komentarji · ' + event.title}
                onClick={(click) => {
                    if (click.target === click.currentTarget) dialog.current?.close()
                }}
            >
                <div className="gallery-detail">
                    <button
                        type="button"
                        className="gallery-close"
                        aria-label="Zapri"
                        onClick={() => dialog.current?.close()}
                    >
                        <Icon name="close" />
                    </button>
                    <img className="gallery-full" src={photo.imageUrl} loading="lazy" alt={photo.alt} />
                    <section className="gallery-discussion">
                        {author}
                        <p>{photo.caption}</p>
                        {eventLink}
                        <div className="gallery-summary">
                            <h2>Komentarji ({comments.length})</h2>
                            {likeButton}
                        </div>
                        <ul ref={list} aria-live="polite">
                            {comments.length === 0 && <li>Še ni komentarjev.</li>}
                            {comments.map((comment) => (
                                <CommentRow
                                    key={comment.id}
                                    comment={comment}
                                    onReply={() => replyTo(comment.user.username)}
                                />
                            ))}
                        </ul>
                        <form onSubmit={addComment}>
                            <textarea
                                ref={input}
                                rows={2}
                                placeholder="Dodaj komentar …"
                                aria-label="Dodaj komentar"
                                maxLength={1000}
                                value={draft}
                                onChange={(change) => {
                                    setDraft(change.target.value)
                                    setError('')
                                }}
                            />
                            <button type="submit" aria-label="Pošlji komentar" disabled={!draft.trim()}>
                                <Icon name="send" />
                            </button>
                            {error && <small role="alert">{error}</small>}
                            <small className="gallery-note">Komentarji in všečki so vidni le do osvežitve.</small>
                        </form>
                    </section>
                </div>
            </dialog>
        </article>
    )
}

export function GalleryPage() {
    const [photos, setPhotos] = useState(() => {
        // Enako kot na strežniku pri manjkajočem koncu uporabimo čas začetka.
        const pastEvents = GALLERY_EVENTS.filter((event) => Date.parse(event.endAt ?? event.startAt) < Date.now())
        return shufflePhotos(
            GALLERY_PHOTOS.filter((photo) => pastEvents.some((event) => event.id === photo.eventId)),
        )
    })

    return (
        <div className="gallery-page" lang="sl">
            <title>Galerija · IDI-VUN</title>
            <header>
                <div className="gallery-bar">
                    <a className="gallery-logo" href="/">
                        <Icon name="sound" />
                        IDI-<span>VUN</span>
                    </a>
                    <nav aria-label="Glavna navigacija">
                        <a href="/">Dogodki</a>
                        <a href="/gallery" aria-current="page">
                            Galerija
                        </a>
                    </nav>
                    <a href="/login" className="gallery-login">
                        Prijavi se
                    </a>
                </div>
            </header>
            <main>
                <div className="gallery-heading">
                    <h1>Utrinki dogodkov</h1>
                    <button type="button" onClick={() => setPhotos(shufflePhotos(photos))}>
                        <Icon name="shuffle" />
                        Premešaj
                    </button>
                </div>
                <div className="gallery-grid">
                    {photos.map((photo) => (
                        <GalleryPost key={photo.id} photo={photo} />
                    ))}
                </div>
                {photos.length === 0 && <p>Za pretekle dogodke še ni fotografij.</p>}
                <footer>Vzorčne objave · Všečki in komentarji se ob osvežitvi strani ponastavijo.</footer>
            </main>
        </div>
    )
}
