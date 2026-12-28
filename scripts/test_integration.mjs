import { execFileSync } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'

const project = 'idi-vun-test-' + randomUUID()
const secret = () => randomBytes(32).toString('hex')
const env = {
    ...process.env,
    COMPOSE_DISABLE_ENV_FILE: '1',
    POSTGRES_PASSWORD: secret(),
    JWT_ACCESS_SECRET: secret(),
    JWT_REFRESH_SECRET: secret(),
}

function compose(...args) {
    execFileSync('docker', ['compose', '-p', project, '-f', 'compose.test.yaml', ...args], {
        env, stdio: 'inherit',
    })
}

try {
    compose('run', '--rm', '--build', '-T', 'tests')
} catch (error) {
    process.exitCode = error.status || 1
    compose('logs', '--no-color', '--tail', '40')
} finally {
    compose('down', '--volumes', '--rmi', 'local')
}
