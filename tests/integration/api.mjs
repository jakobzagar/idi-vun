import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'

const BASE_URL = process.env.TEST_BASE_URL
if (!BASE_URL) throw new Error('Teste zaženi z npm run test:integration.')

// Vsi zahtevki gredo prek frontenda in njegovega posrednika za API.
export async function request(path, { method = 'GET', body, token, cookie, status = 200 } = {}) {
    const headers = {}
    if (body) headers['Content-Type'] = 'application/json'
    if (token) headers.Authorization = 'Bearer ' + token
    if (cookie) headers.Cookie = cookie

    const response = await fetch(BASE_URL + path, {
        method, headers, body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
    })
    assert.equal(response.status, status, `${method} ${path}: HTTP ${response.status}, expected ${status}`)
    return response
}

export async function registerUser() {
    const username = 'ci_' + randomUUID().slice(0, 8)
    const credentials = { email: username + '@example.com', password: randomUUID() }
    const registration = await request('/api/auth/register', {
        method: 'POST', body: { username, ...credentials }, status: 201,
    })
    const account = await registration.json()
    assert.ok(account.id)
    const login = await request('/api/auth/login', { method: 'POST', body: credentials })
    const { accessToken, user } = await login.json()
    assert.equal(user.id, account.id)
    assert.ok(accessToken)
    return { account, token: accessToken, cookie: login.headers.get('set-cookie')?.split(';')[0] }
}
