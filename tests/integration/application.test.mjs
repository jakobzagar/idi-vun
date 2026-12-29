import assert from 'node:assert/strict'
import test from 'node:test'
import { registerUser, request } from './api.mjs'

test('Frontend serves the login page', async () => {
    const response = await request('/login')
    assert.match(await response.text(), /id="root"/)
})

test('API connects to PostgreSQL', async () => {
    const response = await request('/api/health')
    assert.equal((await response.json()).database, 'connected')
})

test('Events and categories are available after migrations', async () => {
    const events = await request('/api/events')
    const categories = await request('/api/categories')
    assert.ok(Array.isArray((await events.json()).events))
    assert.ok(Array.isArray((await categories.json()).categories))
})

test('Regular users cannot publish events', async () => {
    const { token } = await registerUser()
    await request('/api/events', {
        method: 'POST', token, status: 403,
        body: { title: 'Test', startAt: new Date(Date.now() + 86400000).toISOString() },
    })
})

test('Profile changes persist and deleted profiles disappear', async () => {
    const { account, token } = await registerUser()
    const username = account.username + '_edited'
    await request('/api/users/me', { method: 'PATCH', token, body: { username } })
    const profile = await request('/api/users/' + account.id)
    assert.equal((await profile.json()).username, username)
    await request('/api/users/me', { method: 'DELETE', token, status: 204 })
    await request('/api/users/' + account.id, { status: 404 })
})
