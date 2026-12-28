import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parseEnv } from 'node:util'

const SECRET_BYTES = 32
const root = new URL('../', import.meta.url)

function createSecret() {
    return randomBytes(SECRET_BYTES).toString('hex')
}

function setupEnv(path, values = {}) {
    const file = new URL(path, root)
    if (existsSync(file)) {
        console.log(`Kept existing ${path}`)
        return parseEnv(readFileSync(file, 'utf8'))
    }

    const template = readFileSync(new URL(path + '.example', root), 'utf8')
    const content = template.replace(/^(\w+)=[ \t]*$/gm, (line, key) => {
        if (key.startsWith('JWT_')) return key + '=' + createSecret()
        return key in values ? key + '=' + values[key] : line
    })

    writeFileSync(file, content, { flag: 'wx', mode: 0o600 })
    console.log(`Created ${path}`)
    return parseEnv(content)
}

// Prisma na gostitelju in lokalni backend uporabljata isto razvojno bazo.
const defaults = parseEnv(readFileSync(new URL('.env.example', root), 'utf8'))
const { POSTGRES_USER, POSTGRES_DB, POSTGRES_PORT } = defaults
const password = createSecret()
const database = setupEnv('.env', {
    POSTGRES_PASSWORD: password,
    DATABASE_URL: `postgresql://${POSTGRES_USER}:${password}@127.0.0.1:${POSTGRES_PORT}/${POSTGRES_DB}`,
})

if (!database.DATABASE_URL) {
    throw new Error('V korenski datoteki .env nastavi DATABASE_URL.')
}

setupEnv('frontend/.env')
setupEnv('backend/.env', { DATABASE_URL: database.DATABASE_URL })

// Docker potrebuje obstoječo priklopno točko znotraj mape src, ki je samo za branje.
mkdirSync(new URL('backend/src/generated/', root), { recursive: true })
