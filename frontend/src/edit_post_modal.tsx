import {
    useEffect,
    useId,
    useRef,
    useState,
    type SyntheticEvent,
} from 'react'

import './edit_post_modal.css'

type PostId = string | number
type ModalMode = 'edit' | 'delete'

export type Post = {
    id: PostId
    authorId: PostId
    imageUrl: string
    description: string
    tags: string[]
}

export type PostChanges = {
    description: string
    tags: string[]
}

type PostActionsProps = {
    post: Post
    currentUserId: PostId | null
    onSave: (id: PostId, changes: PostChanges) => void | Promise<void>
    onDelete: (id: PostId) => void | Promise<void>
}

type EditPostModalProps = {
    post: Post
    mode: ModalMode
    onClose: () => void
    onSave: PostActionsProps['onSave']
    onDelete: PostActionsProps['onDelete']
}

const MAX_DESCRIPTION_LENGTH = 500
const MAX_TAGS = 10

function EditPostModal({
    post,
    mode,
    onClose,
    onSave,
    onDelete,
}: EditPostModalProps) {
    const [description, setDescription] = useState(post.description)
    const [tags, setTags] = useState([...post.tags])
    const [tag, setTag] = useState('')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const dialogRef = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const descriptionId = useId()
    const tagId = useId()

    useEffect(() => {
        const dialog = dialogRef.current

        if (!dialog) return

        dialog.showModal()

        return () => {
            if (dialog.open) {
                dialog.close()
            }
        }
    }, [])

    function addTag() {
        const newTag = tag.trim()
            .replace(/^#+/, '')
            .replace(/\s+/g, '-')
            .toLowerCase()

        if (!newTag || tags.includes(newTag)) return

        if (tags.length >= MAX_TAGS) {
            setError('Dodaš lahko največ 10 oznak.')
            return
        }

        setTags([...tags, newTag])
        setTag('')
        setError('')
    }

    function removeTag(selectedTag: string) {
        setTags(tags.filter((item) => item !== selectedTag))
        setError('')
    }

    async function handleSave(event: SyntheticEvent<HTMLFormElement>) {
        event.preventDefault()

        if (isSubmitting) return

        setError('')
        setIsSubmitting(true)

        try {
            await onSave(post.id, {
                description: description.trim(),
                tags,
            })

            onClose()
        } catch {
            setError('Sprememb ni bilo mogoče shraniti.')
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleDelete() {
        if (isSubmitting) return

        setError('')
        setIsSubmitting(true)

        try {
            await onDelete(post.id)
            onClose()
        } catch {
            setError('Objave ni bilo mogoče izbrisati.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <dialog
            ref={dialogRef}
            className="edit-post-modal"
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault()

                if (!isSubmitting) {
                    onClose()
                }
            }}
        >
            <div className="edit-post-header">
                <h2 id={titleId}>
                    {mode === 'edit' ? 'Uredi objavo' : 'Izbriši objavo?'}
                </h2>

                <button
                    type="button"
                    className="edit-post-close"
                    aria-label="Zapri"
                    disabled={isSubmitting}
                    onClick={onClose}
                >
                    ×
                </button>
            </div>

            {mode === 'edit' ? (
                <form onSubmit={handleSave}>
                    <img
                        src={post.imageUrl}
                        alt="Fotografija objave"
                        className="edit-post-image"
                    />

                    <div className="edit-post-field">
                        <label htmlFor={descriptionId}>
                            Opis fotografije
                        </label>

                        <textarea
                            id={descriptionId}
                            value={description}
                            maxLength={MAX_DESCRIPTION_LENGTH}
                            disabled={isSubmitting}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            placeholder="Opiši svoj trenutek ..."
                        />

                        <small className="edit-post-counter">
                            {description.length} / {MAX_DESCRIPTION_LENGTH}
                        </small>
                    </div>

                    <div className="edit-post-field">
                        <label htmlFor={tagId}>Oznake</label>

                        <div className="edit-post-tag-input">
                            <input
                                id={tagId}
                                value={tag}
                                maxLength={30}
                                disabled={isSubmitting}
                                placeholder="Dodaj oznako"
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
                                disabled={isSubmitting}
                                onClick={addTag}
                            >
                                +
                            </button>
                        </div>

                        <div className="edit-post-tags">
                            {tags.map((item) => (
                                <button
                                    key={item}
                                    type="button"
                                    disabled={isSubmitting}
                                    aria-label={`Odstrani oznako ${item}`}
                                    onClick={() => removeTag(item)}
                                >
                                    #{item} ×
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && (
                        <p role="alert" className="edit-post-error">
                            {error}
                        </p>
                    )}

                    <div className="edit-post-buttons">
                        <button
                            type="button"
                            className="edit-post-cancel"
                            disabled={isSubmitting}
                            onClick={onClose}
                        >
                            Prekliči
                        </button>

                        <button
                            type="submit"
                            className="edit-post-save"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? 'Shranjevanje ...'
                                : 'Shrani spremembe'}
                        </button>
                    </div>
                </form>
            ) : (
                <>
                    <p className="edit-post-delete-message">
                        Ali si prepričan, da želiš izbrisati to
                        fotografijo? Izbrisane objave ni mogoče
                        obnoviti.
                    </p>

                    {error && (
                        <p role="alert" className="edit-post-error">
                            {error}
                        </p>
                    )}

                    <div className="edit-post-buttons">
                        <button
                            type="button"
                            className="edit-post-cancel"
                            disabled={isSubmitting}
                            onClick={onClose}
                        >
                            Prekliči
                        </button>

                        <button
                            type="button"
                            className="edit-post-delete"
                            disabled={isSubmitting}
                            onClick={() => void handleDelete()}
                        >
                            {isSubmitting
                                ? 'Brisanje ...'
                                : 'Izbriši objavo'}
                        </button>
                    </div>
                </>
            )}
        </dialog>
    )
}

export function PostActions({
    post,
    currentUserId,
    onSave,
    onDelete,
}: PostActionsProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [modalMode, setModalMode] = useState<ModalMode | null>(null)

    // Možnosti urejanja prikažemo samo lastniku objave.
    if (currentUserId === null || currentUserId !== post.authorId) {
        return null
    }

    function openModal(mode: ModalMode) {
        setModalMode(mode)
        setIsMenuOpen(false)
    }

    return (
        <div className="edit-post-actions">
            <button
                type="button"
                className="edit-post-menu-button"
                aria-label="Možnosti objave"
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
                ···
            </button>

            {isMenuOpen && (
                <div className="edit-post-menu">
                    <button
                        type="button"
                        onClick={() => openModal('edit')}
                    >
                        ✎ Uredi objavo
                    </button>

                    <button
                        type="button"
                        className="edit-post-menu-delete"
                        onClick={() => openModal('delete')}
                    >
                        × Izbriši objavo
                    </button>
                </div>
            )}

            {modalMode && (
                <EditPostModal
                    post={post}
                    mode={modalMode}
                    onClose={() => setModalMode(null)}
                    onSave={onSave}
                    onDelete={onDelete}
                />
            )}
        </div>
    )
}