import { useRef, useState } from 'react'
import './search_page.css'

type ResultType = 'events' | 'profiles' | 'photos'
type SearchTab = 'all' | ResultType

type SearchResult = {
    id: number
    type: ResultType
    title: string
    subtitle: string
    details?: string
    category?: string
    image?: string
    initials?: string
    tags: string[]
}

const SECTIONS: { id: ResultType; label: string }[] = [
    { id: 'events', label: 'Dogodki' },
    { id: 'profiles', label: 'Uporabniki' },
    { id: 'photos', label: 'Fotografije' },
]

const TABS: { id: SearchTab; label: string }[] = [
    { id: 'all', label: 'Vse' },
    { id: 'events', label: 'Dogodki' },
    { id: 'profiles', label: 'Profili' },
    { id: 'photos', label: 'Fotografije' },
]

const POPULAR_TAGS = [
    'koncert',
    'glasba',
    'festival',
    'ljubljana',
    'maribor',
]

// Demonstracijski podatki do povezave z API-jem.
const SEARCH_RESULTS: SearchResult[] = [
    {
        id: 1,
        type: 'events',
        title: 'Večer elektronske glasbe',
        subtitle: 'Ljubljana',
        details: '9. januar 2027 · 21:00',
        category: 'Glasba',
        image: 'https://images.unsplash.com/photo-1470229538611-16ba8c7ffbd7?w=800&auto=format&fit=crop&q=80',
        tags: ['koncert', 'glasba', 'ljubljana'],
    },
    {
        id: 2,
        type: 'events',
        title: 'Zimski koncert',
        subtitle: 'Maribor',
        details: '10. januar 2027 · 19:00',
        category: 'Glasba',
        image: 'https://images.ctfassets.net/h0msiyds6poj/2QrSgQ4Jw9bqbWFp0F84ka/c33fe45e695df6daa99008c4e796814e/hanny-naibaho-aWXVxy8BSzc-unsplash.jpg',
        tags: ['koncert', 'glasba', 'maribor'],
    },
    {
        id: 3,
        type: 'profiles',
        title: 'jakob.r',
        subtitle: 'Jakob · 128 sledilcev',
        initials: 'JR',
        tags: [],
    },
    {
        id: 4,
        type: 'profiles',
        title: 'urban.m',
        subtitle: 'Urban · 96 sledilcev',
        initials: 'UM',
        tags: [],
    },
    {
        id: 5,
        type: 'photos',
        title: 'Nepozaben večer',
        subtitle: '@jakob.r · ♡ 48',
        image: 'https://cmsr-web-assets.glos.ac.uk/sites/129/2020/11/05122155/Festival.jpg',
        tags: ['koncert', 'glasba', 'ljubljana'],
    },
    {
        id: 6,
        type: 'photos',
        title: 'Odličen nastop',
        subtitle: '@urban.m · ♡ 35',
        image: 'https://storage.googleapis.com/pro-cms-bucket/Sonar_Pub_Polo_Pan_Martini_Ariel_20250614_9346_2_ce936274d9/Sonar_Pub_Polo_Pan_Martini_Ariel_20250614_9346_2_ce936274d9.jpg',
        tags: ['festival', 'zabava', 'maribor'],
    },
]

// Omogočimo iskanje tudi brez slovenskih šumnikov.
function normalizeText(text: string) {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
}

function matchesSearch(result: SearchResult, query: string) {
    const searchText = normalizeText(
        [
            result.title,
            result.subtitle,
            result.details,
            result.category,
            ...result.tags,
        ].join(' '),
    )

    const words = normalizeText(query).split(/\s+/)

    return words.every((word) => {
        if (word.startsWith('#')) {
            return result.tags.some((tag) =>
                normalizeText(tag).includes(word.slice(1)),
            )
        }

        return searchText.includes(word.replace(/^@/, ''))
    })
}

export function SearchPage() {
    const [query, setQuery] = useState('')
    const [activeTab, setActiveTab] = useState<SearchTab>('all')
    const [selectedResult, setSelectedResult] =
        useState<SearchResult | null>(null)

    const dialogRef = useRef<HTMLDialogElement>(null)

    const filteredResults = SEARCH_RESULTS.filter((result) =>
        matchesSearch(result, query),
    )

    const visibleResults = filteredResults.filter(
        (result) =>
            activeTab === 'all' || result.type === activeTab,
    )

    function getResultCount(tab: SearchTab) {
        if (tab === 'all') return filteredResults.length

        return filteredResults.filter(
            (result) => result.type === tab,
        ).length
    }

    function searchTag(tag: string) {
        setQuery(`#${tag}`)
        setActiveTab('all')
    }

    function clearSearch() {
        setQuery('')
        setActiveTab('all')
    }

    function openResult(result: SearchResult) {
        setSelectedResult(result)
        dialogRef.current?.showModal()
    }

    return (
        <div className="search-page">
            <header className="search-header">
                <a href="/" className="search-logo">
                    idi-<span>vun</span>
                </a>

                <div className="search-header-title">
                    Iskanje
                </div>
            </header>

            <main className="search-container">
                <div className="search-heading">
                    <h1>
                        Odkrij nekaj <span>novega.</span>
                    </h1>

                    <p>
                        Poišči dogodke, ljudi in trenutke,
                        ki te zanimajo.
                    </p>
                </div>

                <div className="search-input-wrapper">
                    <span
                        className="search-icon"
                        aria-hidden="true"
                    />

                    <input
                        type="text"
                        aria-label="Iskanje"
                        placeholder="Poišči dogodek, uporabnika ali #oznako ..."
                        value={query}
                        onChange={(event) =>
                            setQuery(event.target.value)
                        }
                    />

                    {query && (
                        <button
                            type="button"
                            className="search-clear"
                            aria-label="Počisti iskanje"
                            onClick={clearSearch}
                        >
                            ×
                        </button>
                    )}
                </div>

                <div className="search-tabs">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            aria-pressed={activeTab === tab.id}
                            className={`search-tab ${
                                activeTab === tab.id ? 'active' : ''
                            }`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}

                            <span>{getResultCount(tab.id)}</span>
                        </button>
                    ))}
                </div>

                <div className="search-results-heading">
                    <span>
                        {query
                            ? `Rezultati za »${query}«`
                            : 'Razišči'}
                    </span>

                    <span>
                        Število rezultatov: {visibleResults.length}
                    </span>
                </div>

                {SECTIONS.map((section) => {
                    const sectionResults = visibleResults.filter(
                        (result) => result.type === section.id,
                    )

                    if (sectionResults.length === 0) return null

                    return (
                        <section
                            key={section.id}
                            className="search-section"
                        >
                            <div className="search-section-heading">
                                <h2>{section.label}</h2>

                                {activeTab === 'all' && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveTab(section.id)
                                        }
                                    >
                                        Prikaži vse →
                                    </button>
                                )}
                            </div>

                            <div className="search-results-grid">
                                {sectionResults.map((result) => (
                                    <button
                                        key={result.id}
                                        type="button"
                                        className={`search-card ${
                                            result.type === 'photos'
                                                ? 'search-photo-card'
                                                : ''
                                        }`}
                                        onClick={() =>
                                            openResult(result)
                                        }
                                    >
                                        {result.image && (
                                            <img
                                                className="search-card-image"
                                                src={result.image}
                                                alt={result.title}
                                                loading="lazy"
                                            />
                                        )}

                                        {result.initials && (
                                            <div className="search-avatar">
                                                {result.initials}
                                            </div>
                                        )}

                                        <div className="search-card-content">
                                            {result.category && (
                                                <span className="search-category">
                                                    {result.category}
                                                </span>
                                            )}

                                            <h3>{result.title}</h3>
                                            <p>{result.subtitle}</p>

                                            {result.details && (
                                                <p>{result.details}</p>
                                            )}

                                            {result.type === 'photos' && (
                                                <div className="search-card-tags">
                                                    {result.tags.map((tag) => (
                                                        <span key={tag}>
                                                            #{tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {result.type !== 'photos' && (
                                            <span className="search-arrow">
                                                ›
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </section>
                    )
                })}

                {visibleResults.length === 0 && (
                    <div className="search-empty">
                        <span className="search-empty-icon">⌕</span>
                        <h2>Ni rezultatov</h2>

                        <p>
                            Poskusi z drugim iskalnim izrazom.
                        </p>

                        <button
                            type="button"
                            onClick={clearSearch}
                        >
                            Počisti iskanje
                        </button>
                    </div>
                )}

                <section className="search-section">
                    <div className="search-section-heading">
                        <h2>Priljubljene oznake</h2>
                    </div>

                    <div className="search-popular-tags">
                        {POPULAR_TAGS.map((tag) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => searchTag(tag)}
                            >
                                #{tag}
                            </button>
                        ))}
                    </div>
                </section>
            </main>

            <dialog
                ref={dialogRef}
                className="search-dialog"
                onClose={() => setSelectedResult(null)}
            >
                {selectedResult && (
                    <>
                        <h2>{selectedResult.title}</h2>

                        {selectedResult.image && (
                            <img
                                src={selectedResult.image}
                                alt={selectedResult.title}
                            />
                        )}

                        <p>{selectedResult.subtitle}</p>

                        {selectedResult.details && (
                            <p>{selectedResult.details}</p>
                        )}

                        <button
                            type="button"
                            onClick={() => dialogRef.current?.close()}
                        >
                            Zapri
                        </button>
                    </>
                )}
            </dialog>
        </div>
    )
}