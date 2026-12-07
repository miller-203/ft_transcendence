export default function HomePage({ navigate }) {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-6 text-center">
      <section className="max-w-xl">
        <p className="mb-3 text-xs font-extrabold tracking-[0.16em] text-violet-700">LEARNHUB</p>
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-slate-900">Learn together.</h1>
        <p className="mb-8 text-slate-600">Build skills, share what you know, and make progress at your own pace.</p>
        <button className="rounded-lg bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800" onClick={() => navigate('/login')}>Sign in</button>
      </section>
    </main>
  )
}
