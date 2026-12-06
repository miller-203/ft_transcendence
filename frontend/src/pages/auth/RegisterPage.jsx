import { useState } from 'react'
import { API_URL, authRequest } from '../../App'

export default function RegisterPage({ navigate }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', username: '', email: '', password: '', type: 'STUDENT' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await authRequest('register', form)
      localStorage.setItem('learnhub_token', result.token)
      localStorage.setItem('learnhub_user', JSON.stringify(result.user))
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-[1.08fr_.92fr]">
      <section className="m-auto w-[min(100%-3rem,31.25rem)] py-9 text-left" aria-labelledby="register-title">
        <a className="mb-10 inline-flex items-center text-xl font-extrabold tracking-tight text-violet-950" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}><span className="mr-2 h-6 w-2 -skew-x-12 rounded bg-violet-600" />LearnHub</a>
        <p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-violet-700">GET STARTED</p>
        <h1 id="register-title" className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Create your account</h1>
        <p className="mb-6 mt-3 text-sm text-slate-500">Join a community built around learning and teaching.</p>
        <form onSubmit={submit} className="flex flex-col gap-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2"><label className="mt-2 text-xs font-bold text-slate-700" htmlFor="firstName">First name</label><input className="h-11 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="firstName" name="firstName" autoComplete="given-name" required maxLength="100" value={form.firstName} onChange={update} placeholder="First name" /></div>
            <div className="flex flex-col gap-2"><label className="mt-2 text-xs font-bold text-slate-700" htmlFor="lastName">Last name</label><input className="h-11 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="lastName" name="lastName" autoComplete="family-name" required maxLength="100" value={form.lastName} onChange={update} placeholder="Last name" /></div>
          </div>
          <label className="mt-2 text-xs font-bold text-slate-700" htmlFor="username">Username</label>
          <input className="h-11 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="username" name="username" autoComplete="username" required minLength="3" maxLength="10" pattern="[A-Za-z0-9_]{3,10}" value={form.username} onChange={update} placeholder="3–10 letters, numbers, or _" />
          <label className="mt-2 text-xs font-bold text-slate-700" htmlFor="email">Email address</label>
          <input className="h-11 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="email" name="email" type="email" autoComplete="email" required maxLength="254" value={form.email} onChange={update} placeholder="you@example.com" />
          <label className="mt-2 text-xs font-bold text-slate-700" htmlFor="Boi">Boi</label>
          <input className="h-11 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="Boi" name="Boi" type="text" autoComplete="off" maxLength="100" value={form.Boi} onChange={update} placeholder="Boi (Option)" />
          <label className="mt-2 text-xs font-bold text-slate-700" htmlFor="register-password">Password</label>
          <input className="h-11 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="register-password" name="password" type="password" autoComplete="new-password" required minLength="8" maxLength="72" value={form.password} onChange={update} placeholder="At least 8 characters" />
          <label className="mt-2 text-xs font-bold text-slate-700" htmlFor="type">I want to</label>
          <select className="h-11 rounded-lg border border-slate-200 bg-white px-3.5 text-sm outline-none focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="type" name="type" value={form.type} onChange={update}><option value="STUDENT">Learn as a student</option><option value="TEACHER">Teach as an instructor</option></select>
          {error && <p className="text-xs leading-5 text-rose-700" role="alert">{error}</p>}
          <button className="mt-3 h-12 rounded-lg bg-violet-700 text-sm font-bold text-white shadow-lg shadow-violet-700/20 transition hover:-translate-y-px hover:bg-violet-800 disabled:cursor-wait disabled:opacity-70" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-500">Already have an account? <a className="font-bold text-violet-700 hover:underline" href="/login" onClick={(event) => { event.preventDefault(); navigate('/login') }}>Sign in</a></p>
        <div className="my-3 flex items-center gap-3 text-[10px] font-semibold tracking-widest text-slate-400"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div>
        <button className="flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50" type="button" onClick={() => { window.location.assign(`${API_URL}/api/auth/google`) }}><span className="font-bold text-lg text-blue-600">G</span>Sign up with Google</button>
      </section>
      <aside className="relative hidden min-h-screen flex-col justify-center overflow-hidden bg-gradient-to-br from-indigo-900 via-violet-700 to-violet-500 p-[10%] text-white md:flex"><div className="absolute -bottom-80 -left-36 h-[520px] w-[520px] rounded-full border border-white/15" /><div className="relative"><span className="mb-16 grid h-13 w-13 place-items-center rounded-2xl border border-white/30 bg-white/10 text-2xl font-extrabold">L</span><p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-violet-200">GROW AT YOUR OWN PACE</p><h2 className="mb-4 max-w-sm text-5xl font-bold leading-tight tracking-tight">Make learning part of your story.</h2><p className="max-w-sm text-sm leading-7 text-violet-100">Find a path that fits you, and take the next step with LearnHub.</p></div><span className="absolute bottom-10 text-xs text-violet-200">LearnHub · Learn together</span></aside>
    </main>
  )
}
