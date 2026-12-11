import { useState } from 'react'

function App() {
    const [count, setCount] = useState(0)

    return (
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-900 text-white">
            <h1 className="text-4xl font-bold">idi-vun</h1>
            <button
                type="button"
                className="rounded-lg bg-sky-500 px-4 py-2 font-medium hover:bg-sky-400"
                onClick={() => setCount((count) => count + 1)}
            >
                Count is {count}
            </button>
        </main>
    )
}

export default App
