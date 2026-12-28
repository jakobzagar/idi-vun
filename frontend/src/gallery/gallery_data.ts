import december from './images/december.jpg'
import festival from '../create_event/event_preview.jpg'
import band from './images/band.jpg'
import confetti from './images/confetti.jpg'
import crowd from './images/crowd.jpg'
import encore from './images/encore.jpg'
import guitar from './images/guitar.jpg'
import lasers from './images/lasers.jpg'
import singer from './images/singer.jpg'
import stage from './images/stage.jpg'
import david from './images/david.jpg'
import eva from './images/eva.jpg'
import jakob from './images/jakob.jpg'
import lana from './images/lana.jpg'
import maja from './images/maja.jpg'
import nina from './images/nina.jpg'
import rok from './images/rok.jpg'

// Vzorčni dogodki uporabljajo iste ID-je in datume kot obstoječa stran s podrobnostmi.
export const GALLERY_EVENTS = [
    {
        id: 1,
        title: 'Večer elektronske glasbe',
        startAt: '2027-01-09T21:00:00+01:00',
        endAt: null,
        location: { city: 'Ljubljana' },
    },
    {
        id: 2,
        title: 'Zimski koncert',
        startAt: '2027-01-10T19:00:00+01:00',
        endAt: null,
        location: { city: 'Maribor' },
    },
    {
        id: 3,
        title: 'Študentska zabava',
        startAt: '2027-01-15T22:00:00+01:00',
        endAt: null,
        location: { city: 'Celje' },
    },
    {
        id: 4,
        title: 'Kulturni večer',
        startAt: '2027-01-16T18:00:00+01:00',
        endAt: null,
        location: { city: 'Koper' },
    },
    {
        id: 5,
        title: 'Decembrski koncert',
        startAt: '2026-12-19T21:00:00+01:00',
        endAt: null,
        location: { city: 'Maribor' },
    },
]

const USERS = {
    david: { id: 1, username: 'David', avatarUrl: david },
    eva: { id: 2, username: 'evav', avatarUrl: eva },
    jakob: { id: 3, username: 'Jakob', avatarUrl: jakob },
    lana: { id: 4, username: 'lana_m', avatarUrl: lana },
    maja: { id: 5, username: 'majap', avatarUrl: maja },
    nina: { id: 6, username: 'nina_k', avatarUrl: nina },
    urh: { id: 8, username: 'Urh', avatarUrl: null },
    rok: { id: 7, username: 'rok99', avatarUrl: rok },
}

type Author = { id: number; username: string; avatarUrl: string | null }

export type GalleryComment = {
    id: number
    user: Author
    content: string
    likeCount: number
}

export type GalleryPhoto = {
    id: number
    eventId: number
    user: Author
    createdAt: string
    imageUrl: string
    alt: string
    caption: string
    tags?: string
    likeCount: number
    comments: GalleryComment[]
}

// Všečki so samo vzorčni podatki. PhotoRating v projektu predstavlja oceno od 1 do 5.
export const GALLERY_PHOTOS: GalleryPhoto[] = [
    {
        id: 1,
        eventId: 5,
        user: USERS.lana,
        createdAt: '2026-12-20',
        imageUrl: festival,
        alt: 'Vijolično osvetljen festivalski oder z dvignjenimi rokami v množici',
        caption: 'Še zadnji komad, potem pa peš čez praznični Maribor.',
        likeCount: 128,
        comments: [
            { id: 1, user: USERS.rok, content: 'Tisti bis je bil najboljši del večera.', likeCount: 9 },
            { id: 2, user: USERS.eva, content: 'A ste se po koncertu ustavili še na čaju?', likeCount: 3 },
            { id: 3, user: USERS.lana, content: '@evav Ja, pri tržnici!', likeCount: 2 },
        ],
    },
    {
        id: 2,
        eventId: 5,
        user: USERS.david,
        createdAt: '2026-12-20',
        imageUrl: singer,
        alt: 'Pevka z mikrofonom v snopu bele svetlobe in odrskem dimu',
        caption: 'Za refren je zadostoval en sam znak z roko.',
        likeCount: 86,
        comments: [
            { id: 1, user: USERS.maja, content: 'To se je slišalo vse do zadnje vrste.', likeCount: 4 },
            { id: 2, user: USERS.jakob, content: 'Kako ti je uspelo ujeti ravno ta trenutek?', likeCount: 1 },
        ],
    },
    {
        id: 3,
        eventId: 5,
        user: USERS.jakob,
        createdAt: '2026-12-20',
        imageUrl: stage,
        alt: 'Silhuete občinstva pred odrom z rumenimi reflektorji',
        caption: 'Se vidimo na naslednjem koncertu!',
        tags: '#koncert #zabava',
        likeCount: 18,
        comments: [{ id: 1, user: USERS.david, content: 'Naslednjič ponovimo!', likeCount: 4 }],
    },
    {
        id: 4,
        eventId: 1,
        user: USERS.rok,
        createdAt: '2027-01-09',
        imageUrl: lasers,
        alt: 'Barvni svetlobni žarki in konfeti nad plesiščem',
        caption: 'Ko se je prižgala še zadnja luč nad plesiščem.',
        likeCount: 73,
        comments: [{ id: 1, user: USERS.lana, content: 'Prvič na takšnem večeru in že čakam naslednjega.', likeCount: 6 }],
    },
    {
        id: 5,
        eventId: 4,
        user: USERS.eva,
        createdAt: '2027-01-16',
        imageUrl: guitar,
        alt: 'Glasbeniki s kitarami med nastopom na prostem',
        caption: 'Prišli smo malo prej in ujeli še tonsko vajo.',
        likeCount: 49,
        comments: [],
    },
    {
        id: 6,
        eventId: 5,
        user: USERS.david,
        createdAt: '2026-12-19',
        imageUrl: crowd,
        alt: 'Nasmejano občinstvo v prvih vrstah na koncertu',
        caption: 'Noro vzdušje, odličen večer!',
        tags: '#glasba #maribor #idivun',
        likeCount: 24,
        comments: [
            { id: 1, user: USERS.jakob, content: 'Vrhunsko!', likeCount: 8 },
            { id: 2, user: USERS.urh, content: 'Super dogodek.', likeCount: 3 },
        ],
    },
    {
        id: 7,
        eventId: 5,
        user: USERS.nina,
        createdAt: '2026-12-21',
        imageUrl: band,
        alt: 'Črno-bela fotografija skupine na osvetljenem odru',
        caption: 'Tale je uspela čisto brez barv.',
        likeCount: 112,
        comments: [{ id: 1, user: USERS.maja, content: 'Kot naslovnica plošče.', likeCount: 11 }],
    },
    {
        id: 8,
        eventId: 3,
        user: USERS.maja,
        createdAt: '2027-01-15',
        imageUrl: confetti,
        alt: 'Modro osvetljeno plesišče pod oblakom konfetov',
        caption: 'Še danes najdem kakšen konfet v žepu.',
        likeCount: 156,
        comments: [
            { id: 1, user: USERS.lana, content: 'Jaz jih imam še v torbi.', likeCount: 7 },
            { id: 2, user: USERS.rok, content: 'Kdo je igral proti koncu?', likeCount: 2 },
            { id: 3, user: USERS.maja, content: '@rok99 Zaključil je domači dvojec.', likeCount: 1 },
        ],
    },
    {
        id: 9,
        eventId: 2,
        user: USERS.lana,
        createdAt: '2027-01-10',
        imageUrl: encore,
        alt: 'Občinstvo pred odrom v oranžni svetlobi',
        caption: 'Zunaj je zmrzovalo, pred odrom pa nam je bilo vroče.',
        likeCount: 64,
        comments: [{ id: 1, user: USERS.david, content: 'S katere strani si slikala?', likeCount: 0 }],
    },
    {
        id: 10,
        eventId: 5,
        user: USERS.rok,
        createdAt: '2026-12-21',
        imageUrl: december,
        alt: 'Osvetljen oder z množico med decembrskim koncertom',
        caption: 'Spomin na sobotni koncert v Mariboru.',
        likeCount: 37,
        comments: [],
    },
]
