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

// Številčni ID-ji se ujemajo z obstoječo predstavitveno stranjo dogodka.
export const GALLERY_EVENTS = [
    {
        id: 5,
        title: 'Decembrski koncert',
        startAt: '2026-12-19T21:00:00+01:00',
        endAt: null,
        location: { name: 'Maribor', city: 'Maribor', latitude: 46.5547, longitude: 15.6459 },
        organizer: 'Demo organizator Maribor',
        description: 'Glasbeni večer z nastopi v živo in prazničnim vzdušjem.',
        image: december,
        rating: 4.8,
        ratingCount: 24,
    },
    {
        id: 6,
        title: 'Noč ob Dravi',
        startAt: '2025-06-28T20:00:00+02:00',
        endAt: '2025-06-29T01:00:00+02:00',
        location: { name: 'Lent', city: 'Maribor', latitude: 46.556, longitude: 15.645 },
        organizer: 'Oder ob Dravi',
        description: 'Poletni koncert na Lentu z nastopi domačih skupin in zaključnim večernim setom.',
        image: encore,
    },
    {
        id: 7,
        title: 'Spekter v K4',
        startAt: '2025-10-10T23:00:00+02:00',
        endAt: '2025-10-11T05:00:00+02:00',
        location: { name: 'Klub K4', city: 'Ljubljana', latitude: 46.055, longitude: 14.503 },
        organizer: 'Kolektiv Spekter',
        description: 'Klubska noč na dveh plesiščih z elektronsko glasbo in svetlobno predstavo.',
        image: lasers,
    },
    {
        id: 8,
        title: 'Valovi zvoka',
        startAt: '2025-08-16T18:30:00+02:00',
        endAt: '2025-08-17T00:30:00+02:00',
        location: { name: 'Ukmarjev trg', city: 'Koper', latitude: 45.549, longitude: 13.726 },
        organizer: 'Valovi',
        description: 'Festival na koprski obali z dvema odroma, akustičnimi nastopi in večernim koncertom.',
        image: festival,
    },
    {
        id: 9,
        title: 'Ojačevalnica',
        startAt: '2025-04-04T20:00:00+02:00',
        endAt: '2025-04-04T23:30:00+02:00',
        location: { name: 'Kino Šiška', city: 'Ljubljana', latitude: 46.069, longitude: 14.489 },
        organizer: 'Ojačevalnica',
        description: 'Večer kitarskih skupin z nastopom glasbenih gostov iz Maribora in Ljubljane.',
        image: band,
    },
    {
        id: 10,
        title: 'Pod grajskim nebom',
        startAt: '2025-07-12T19:00:00+02:00',
        endAt: '2025-07-12T23:45:00+02:00',
        location: { name: 'Stari grad', city: 'Celje', latitude: 46.22, longitude: 15.272 },
        organizer: 'Grajski oder',
        description: 'Koncert pod zvezdami na grajskem dvorišču, od akustičnega uvoda do skupnega zaključka.',
        image: guitar,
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
        eventId: 8,
        user: USERS.lana,
        createdAt: '2025-08-17',
        imageUrl: festival,
        alt: 'Vijolično osvetljen festivalski oder z dvignjenimi rokami v množici',
        caption: 'Še zadnji komad, potem pa peš ob morju do doma.',
        likeCount: 128,
        comments: [
            { id: 1, user: USERS.rok, content: 'Tisti bis je bil najboljši del večera.', likeCount: 9 },
            { id: 2, user: USERS.eva, content: 'A ste tudi vi šli potem na sladoled?', likeCount: 3 },
            { id: 3, user: USERS.lana, content: '@evav Ja, pri tržnici!', likeCount: 2 },
        ],
    },
    {
        id: 2,
        eventId: 9,
        user: USERS.david,
        createdAt: '2025-04-05',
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
        eventId: 7,
        user: USERS.rok,
        createdAt: '2025-10-11',
        imageUrl: lasers,
        alt: 'Barvni svetlobni žarki in konfeti nad plesiščem',
        caption: 'Ko se je prižgala še zadnja luč nad plesiščem.',
        likeCount: 73,
        comments: [{ id: 1, user: USERS.lana, content: 'Prvič v K4 in že čakam naslednji večer.', likeCount: 6 }],
    },
    {
        id: 5,
        eventId: 10,
        user: USERS.eva,
        createdAt: '2025-07-13',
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
        eventId: 9,
        user: USERS.nina,
        createdAt: '2025-04-06',
        imageUrl: band,
        alt: 'Črno-bela fotografija skupine na osvetljenem odru',
        caption: 'Tale je uspela čisto brez barv.',
        likeCount: 112,
        comments: [{ id: 1, user: USERS.maja, content: 'Kot naslovnica plošče.', likeCount: 11 }],
    },
    {
        id: 8,
        eventId: 7,
        user: USERS.maja,
        createdAt: '2025-10-12',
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
        eventId: 6,
        user: USERS.lana,
        createdAt: '2025-06-30',
        imageUrl: encore,
        alt: 'Občinstvo pred odrom v oranžni svetlobi',
        caption: 'Sonce je zašlo za odrom. Potem pa še dve uri glasbe.',
        likeCount: 64,
        comments: [{ id: 1, user: USERS.david, content: 'S katere strani si slikala?', likeCount: 0 }],
    },
]
