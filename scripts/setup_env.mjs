import { copyFileSync, constants } from 'node:fs'

for (const workspace of ['frontend', 'backend']) {
    const source = new URL(`../${workspace}/.env.example`, import.meta.url)
    const destination = new URL(`../${workspace}/.env`, import.meta.url)

    try {
        copyFileSync(source, destination, constants.COPYFILE_EXCL)
        console.log(`Created ${workspace}/.env`)
    } catch (error) {
        if (error.code !== 'EEXIST') {
            throw error
        }

        console.log(`Kept existing ${workspace}/.env`)
    }
}
