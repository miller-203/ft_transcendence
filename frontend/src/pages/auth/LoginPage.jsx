import { useState } from 'react'
import { API_URL, authRequest } from '../../api/client'
import AuthPromoPanel from '../../components/features/auth/AuthPromoPanel'
import GoogleMark from '../../components/ui/GoogleMark'
import BrandLink from '../../components/ui/BrandLink'
import useAuth from '../../hooks/useAuth'
import { firstSchemaError, loginSchema } from '../../utils/schemas/auth'

export default function LoginPage({ navigate }) {
  const { signIn } = useAuth()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    const parsed = loginSchema.safeParse(form)
    if (!parsed.success) {
      setError(firstSchemaError(parsed.error))
      return
    }
    setBusy(true)
    try {
      const result = await authRequest('login', parsed.data)
      signIn(result.user)
      if (result.user.role === 'admin') {
        navigate('/admin')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-svh w-full place-items-center overflow-hidden bg-slate-100 p-4 sm:p-6">
      <div className="grid h-auto max-h-[calc(100svh-2rem)] w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/10 md:h-[min(760px,calc(100svh-3rem))] md:grid-cols-[1fr_.95fr]">
        <AuthPromoPanel eyebrow="LEARN SOMETHING NEW" title="Your next chapter starts here." description="Build skills, share what you know, and make progress at your own pace." />
        <section className="mx-auto flex w-full max-w-lg flex-col justify-center px-6 py-7 text-left sm:px-10 md:px-12 md:py-8" aria-labelledby="login-title">
          <BrandLink navigate={navigate} className="mb-8" />
          <p className="mb-2 text-[11px] font-extrabold tracking-[0.16em] text-violet-700">WELCOME BACK</p>
          <h1 id="login-title" className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Sign in to your account</h1>
          <p className="mb-8 mt-2 text-sm text-slate-500">Pick up where you left off and keep learning.</p>
          <form onSubmit={submit} className="flex flex-col gap-1.5">
            <label className="mt-1 text-xs font-bold text-slate-700" htmlFor="identifier">Email or username</label>
            <input className="h-12 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="identifier" name="identifier" autoComplete="username" required value={form.identifier} onChange={update} placeholder="you@example.com" />
            <label className="mt-1 text-xs font-bold text-slate-700" htmlFor="password">Password</label>
            <input className="h-12 rounded-lg border border-slate-200 px-3.5 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100" id="password" name="password" type="password" autoComplete="current-password" required value={form.password} onChange={update} placeholder="Enter your password" />
            {error && <p className="text-xs leading-5 text-rose-700" role="alert">{error}</p>}
            <button className="mt-3 h-12 rounded-lg bg-violet-700 text-sm font-bold text-white shadow-lg shadow-violet-700/20 transition hover:-translate-y-px hover:bg-violet-800 disabled:cursor-wait disabled:opacity-70" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
          <p className="mt-4 text-center text-xs text-slate-500">New to LearnHub? <a className="font-bold text-violet-700 hover:underline" href="/register" onClick={(event) => { event.preventDefault(); navigate('/register') }}>Create an account</a></p>
          <div className="my-8 flex items-center gap-3 text-[10px] font-semibold tracking-widest text-slate-400"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div>
          <button className="flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50" type="button" onClick={() => { window.location.assign(`${API_URL}/api/auth/google`) }}><GoogleMark />Continue with Google</button>
        </section>
      </div>
    </main>
  )
}
