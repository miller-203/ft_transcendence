import { useState } from 'react'
import { API_URL, authRequest } from '../../App'

export default function LoginPage({ navigate }) {
  const [form, setForm] = useState({ identifier: '', password: '' })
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
      const result = await authRequest('login', form)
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
      <section className="m-auto w-[min(100%-3rem,27.5rem)] py-10 text-left" aria-labelledby="login-title">
        <a className="mb-14 inline-flex items-center text-xl font-extrabold tracking-tight text-violet-950" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}><span className="mr-2 h-6 w-2 -skew-x-12 rounded bg-violet-600" />LearnHub</a>
        <p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-violet-700">WELCOME BACK</p>
        <h1 id="login-title" className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Sign in to your account</h1>
        <p className="mb-8 mt-3 text-sm text-slate-500">Pick up where you left off and keep learning.</p>
        <button className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50" type="button" onClick={() => { window.location.assign(`${API_URL}/api/auth/google`) }}><GoogleMark />Continue with Google</button>
        <div className="my-5 flex items-center gap-3 text-[10px] font-semibold tracking-widest text-slate-400"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div>
        <form onSubmit={submit} className="flex flex-col gap-2.5">
          <label className="mt-2 text-xs font-bold text-slate-700" htmlFor="identifier">Email or username</label>
          <input className="h-12 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="identifier" name="identifier" autoComplete="username" required value={form.identifier} onChange={update} placeholder="you@example.com" />
          <label className="mt-2 text-xs font-bold text-slate-700" htmlFor="password">Password</label>
          <input className="h-12 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={update} placeholder="Enter your password" />
          {error && <p className="text-xs leading-5 text-rose-700" role="alert">{error}</p>}
          <button className="mt-4 h-12 rounded-lg bg-violet-700 text-sm font-bold text-white shadow-lg shadow-violet-700/20 transition hover:-translate-y-px hover:bg-violet-800 disabled:cursor-wait disabled:opacity-70" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-500">New to LearnHub? <a className="font-bold text-violet-700 hover:underline" href="/register" onClick={(event) => { event.preventDefault(); navigate('/register') }}>Create an account</a></p>
      </section>
      <aside className="relative hidden min-h-screen flex-col justify-center overflow-hidden bg-gradient-to-br from-indigo-900 via-violet-700 to-violet-500 p-[10%] text-white md:flex"><div className="absolute -right-44 -top-44 h-[440px] w-[440px] rounded-full border border-white/15 shadow-[0_0_0_45px_rgba(255,255,255,0.03),0_0_0_90px_rgba(255,255,255,0.02)]" /><div className="relative"><span className="mb-16 grid h-13 w-13 place-items-center rounded-2xl border border-white/30 bg-white/10 text-2xl font-extrabold">L</span><p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-violet-200">LEARN SOMETHING NEW</p><h2 className="mb-4 max-w-sm text-5xl font-bold leading-tight tracking-tight">Your next chapter starts here.</h2><p className="max-w-sm text-sm leading-7 text-violet-100">Build skills, share what you know, and make progress at your own pace.</p></div><span className="absolute bottom-10 text-xs text-violet-200">LearnHub · Learn together</span></aside>
    </main>
  )
}

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(0 6)"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.93c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.41 38.05 46.98 31.87 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z" transform="translate(0 -1)"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(0 -5)"/></svg>
}
