function WelcomeSection({ user }) {
  const displayName = user?.firstName || user?.username || 'learner'

  return (
    <section className="welcome-section mx-auto mt-12 max-w-3xl rounded-2xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-12">
      <p className="mb-3 text-xs font-extrabold tracking-[0.16em] text-violet-700">YOUR LEARNING SPACE</p>
      <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Welcome, {displayName}.</h1>
      <p className="text-sm leading-6 text-slate-500">Pick up where you left off or find something new.</p>
    </section>
  )
}

export default WelcomeSection