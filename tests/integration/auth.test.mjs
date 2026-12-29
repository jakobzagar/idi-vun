import assert from 'node:assert/strict'
import test from 'node:test'
import { registerUser, request } from './api.mjs'

test('Registration rejects invalid input', async () => {
    const response = await request('/api/auth/register', {
        method: 'POST', body: { email: 'invalid', password: 'short' }, status: 400,
    })
    const { error } = await response.json()
    assert.ok(error.fields.some(({ field }) => field === 'password'))
})

test('Anonymous requests cannot access the current account', async () => {
    await request('/api/auth/me', { status: 401 })
})

test('Registration and login grant access to the matching profile', async () => {
    const { account, token } = await registerUser()
    const profile = await request('/api/auth/me', { token })
    assert.equal((await profile.json()).id, account.id)
})

test('Logout revokes the refreshed session', async () => {
    const { cookie } = await registerUser()
    assert.match(cookie, /^refreshToken=.+/)
    const refreshed = await request('/api/auth/refresh', { method: 'POST', cookie })
    const nextCookie = refreshed.headers.get('set-cookie')?.split(';')[0]
    assert.match(nextCookie, /^refreshToken=.+/)
    await request('/api/auth/logout', { method: 'POST', cookie: nextCookie, status: 204 })
    await request('/api/auth/refresh', { method: 'POST', cookie: nextCookie, status: 401 })
})
