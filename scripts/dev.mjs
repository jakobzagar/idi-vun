import { spawn } from 'node:child_process'

const isWindows = process.platform === 'win32'
const children = []
let stopping = false

function signalChild(child, signal) {
    if (!child.pid) {
        return
    }

    try {
        if (isWindows) {
            spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
        } else {
            process.kill(-child.pid, signal)
        }
    } catch (error) {
        if (error.code !== 'ESRCH') {
            console.error(error.message)
        }
    }
}

function stop(exitCode) {
    if (stopping) {
        return
    }

    stopping = true
    process.exitCode = exitCode

    for (const child of children) {
        signalChild(child, 'SIGTERM')
    }

    setTimeout(() => {
        for (const child of children) {
            signalChild(child, 'SIGKILL')
        }
    }, 3000).unref()
}

for (const workspace of ['frontend', 'backend']) {
    const child = spawn(process.execPath, ['--run', 'dev'], {
        cwd: new URL(`../${workspace}/`, import.meta.url),
        stdio: 'inherit',
        detached: !isWindows,
    })

    children.push(child)
    child.on('error', (error) => {
        console.error(`${workspace}: ${error.message}`)
        stop(1)
    })
    child.on('exit', (code) => stop(code ?? 1))
}

process.on('SIGINT', () => stop(130))
process.on('SIGTERM', () => stop(143))
