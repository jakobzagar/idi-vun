import type { LoginInput, RegisterInput } from '@idi-vun/shared'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
const AUTH_URL = API_BASE_URL + '/auth'
const REQUEST_TIMEOUT_MS = 15_000

// Dostopni žeton ostane samo v pomnilniku. Piškotek HttpOnly upravlja brskalnik.
let accessToken = ''

function authRequest(path: string, options: RequestInit) {
    return fetch(AUTH_URL + path, {
        ...options,
        credentials: 'include',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
}

function readAccessToken(token: unknown) {
    if (typeof token !== 'string' || !token) throw new Error('Manjka dostopni žeton.')
    return token
}

export async function submitAccount(mode: 'login' | 'register', data: LoginInput | RegisterInput) {
    const response = await authRequest('/' + mode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    })
    const result = await response.json().catch(() => null)

    if (response.ok) {
        if (mode === 'login') {
            accessToken = readAccessToken(result?.accessToken)
        } else if (response.status !== 201 || typeof result?.username !== 'string') {
            throw new Error('Strežnik ni potrdil registracije.')
        }
    }

    return { status: response.status, ok: response.ok, error: result?.error }
}

async function loadUsername(): Promise<string | null> {
    // Po osvežitvi strani lahko nov žeton pridobimo s piškotkom obstoječe seje.
    if (!accessToken) {
        const response = await authRequest('/refresh', { method: 'POST' })
        if (response.status === 401) return null
        if (!response.ok) throw new Error('Obnova seje ni uspela.')

        const session = await response.json()
        accessToken = readAccessToken(session?.accessToken)
    }

    const response = await authRequest('/me', {
        headers: { Authorization: 'Bearer ' + accessToken },
    })
    if (response.status === 401) {
        accessToken = ''
        return null
    }
    if (!response.ok) throw new Error('Preverjanje prijave ni uspelo.')

    const user = await response.json()
    if (!user?.username || typeof user.username !== 'string') {
        throw new Error('Manjka uporabniško ime.')
    }
    return user.username
}

// Sočasni klici (tudi v React StrictMode) si delijo eno obnovo seje.
let pendingSession: Promise<string | null> | null = null

export function getUsername() {
    if (!pendingSession) {
        pendingSession = loadUsername().finally(() => {
            pendingSession = null
        })
    }
    return pendingSession
}

export async function logout() {
    const response = await authRequest('/logout', { method: 'POST' })
    if (response.status !== 204) throw new Error('Odjava ni uspela.')
    accessToken = ''
}
