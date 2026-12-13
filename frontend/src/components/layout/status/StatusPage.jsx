export default function StatusPage({ code, title, message, action }) {
  return (
    <main className="grid min-h-screen place-items-center bg-gray-100 px-6 text-center">
      <section>
        <p className="mb-2 text-sm font-bold tracking-widest text-violet-700">{code}</p>
        <h1 className="mb-4 text-4xl font-bold text-slate-900">{title}</h1>
        <p className="text-lg text-gray-700">{message}</p>
        <button className="mt-4 rounded-md bg-violet-700 px-4 py-2 text-white hover:bg-violet-800 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2" onClick={() => window.history.back()}>
          {action}
        </button>
      </section>
    </main>
  )
}
