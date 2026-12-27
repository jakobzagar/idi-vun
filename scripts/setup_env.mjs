import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const SECRET_BYTES = 32
// prazne skrivnosti v vzorcu dobijo vsaka svojo naključno vrednost
const EMPTY_SECRET_PATTERN = /^(JWT_\w+_SECRET=)[ \t]*(?=\r?$)/gm

for (const workspace of ['frontend', 'backend']) {
    const source = new URL(`../${workspace}/.env.example`, import.meta.url)
    const destination = new URL(`../${workspace}/.env`, import.meta.url)
    const content = readFileSync(source, 'utf8').replace(
        EMPTY_SECRET_PATTERN,
        (_match, prefix) => prefix + randomBytes(SECRET_BYTES).toString('hex'),
    )

    try {
        writeFileSync(destination, content, { flag: 'wx' })
        console.log(`Created ${workspace}/.env`)
    } catch (error) {
        if (error.code !== 'EEXIST') {
            throw error
        }

        console.log(`Kept existing ${workspace}/.env`)
    }
}
