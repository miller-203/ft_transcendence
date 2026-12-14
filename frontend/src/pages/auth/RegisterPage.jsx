import { useState } from 'react'
import { API_URL, authRequest } from '../../api/client'
import AuthPromoPanel from '../../components/features/auth/AuthPromoPanel'
import GoogleMark from '../../components/ui/GoogleMark'
import BrandLink from '../../components/ui/BrandLink'
import useAuth from '../../hooks/useAuth'
import { firstSchemaError, registerSchema } from '../../utils/schemas/auth'

const inputClass = 'min-w-0 h-9 rounded-lg border border-slate-300 px-3 text-xs outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-2 focus:ring-admin-tint'
const labelClass = 'text-[11px] font-bold text-admin-ink'

export default function RegisterPage({ navigate }) {
  const { signIn } = useAuth()
  const [form, setForm] = useState({ avatar: '/avatars/avatar-1.svg', firstName: '', lastName: '', username: '', email: '', bio: '', password: '', type: 'STUDENT' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    const { avatar, ...fields } = form
    const parsed = registerSchema.safeParse(fields)
    if (!parsed.success) {
      setError(firstSchemaError(parsed.error))
      return
    }
    setBusy(true)
    try {
      const payload = new FormData()
      Object.entries({ ...parsed.data, avatar }).forEach(([key, value]) => {
        if (value !== null && value !== '') payload.append(key, value)
      })
      const result = await authRequest('register', payload)
      signIn(result.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-svh w-full place-items-center bg-admin-canvas text-admin-navy p-4 sm:p-6">
      <div className="grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-admin-navy/10 md:min-h-[min(820px,calc(100svh-3rem))] md:grid-cols-[1fr_.95fr]">
        <AuthPromoPanel eyebrow="GROW AT YOUR OWN PACE" title="Make learning part of your story." description="Find a path that fits you, and take the next step with LearnHub." decoration="bottom" />
        <section className="mx-auto flex min-w-0 w-full max-w-xl flex-col justify-center px-5 py-5 text-left sm:px-8 md:px-10" aria-labelledby="register-title">
          <BrandLink blue navigate={navigate} className="mb-4" />
          <p className="mb-1 text-[10px] font-extrabold tracking-[0.16em] text-admin-blue">GET STARTED</p>
          <h1 id="register-title" className="text-2xl font-bold tracking-tight text-admin-navy sm:text-3xl mb-8 mt-2">Create your account</h1>
          <form onSubmit={submit}>
            <div className="mb-6 flex flex-col items-center gap-3">
              <span className={labelClass}>Choose your avatar</span>
              <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Choose your avatar">
                {Array.from({ length: 8 }, (_, index) => {
                  const avatar = `/avatars/avatar-${index + 1}.svg`
                  const selected = form.avatar === avatar
                  return (
                    <button key={avatar} type="button" role="radio" aria-checked={selected} aria-label={`Avatar ${index + 1}`} onClick={() => setForm((current) => ({ ...current, avatar }))} className={`h-12 w-12 overflow-hidden rounded-full border-2 transition ${selected ? 'border-admin-blue ring-2 ring-admin-tint' : 'border-transparent hover:border-admin-blue'}`}>
                      <img src={avatar} alt="" className="h-full w-full" />
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-4.5">
              <div className="flex flex-col gap-1"><label className={labelClass} htmlFor="firstName">First name</label><input className={inputClass} id="firstName" name="firstName" autoComplete="given-name" required maxLength="100" value={form.firstName} onChange={update} placeholder="First name" /></div>
              <div className="flex flex-col gap-1"><label className={labelClass} htmlFor="lastName">Last name</label><input className={inputClass} id="lastName" name="lastName" autoComplete="family-name" required maxLength="100" value={form.lastName} onChange={update} placeholder="Last name" /></div>
              <div className="flex flex-col gap-1"><label className={labelClass} htmlFor="username">Username</label><input className={inputClass} id="username" name="username" autoComplete="username" required minLength="3" maxLength="10" value={form.username} onChange={update} placeholder="3–10 characters" /></div>
              <div className="flex flex-col gap-1"><label className={labelClass} htmlFor="email">Email address</label><input className={inputClass} id="email" name="email" type="email" autoComplete="email" required maxLength="254" value={form.email} onChange={update} placeholder="you@example.com" /></div>
              <div className="flex flex-col gap-1"><label className={labelClass} htmlFor="bio">Bio</label><input className={inputClass} id="bio" name="bio" autoComplete="off" maxLength="2000" value={form.bio} onChange={update} placeholder="Optional" /></div>
              <div className="flex flex-col gap-1"><label className={labelClass} htmlFor="register-password">Password</label><input className={inputClass} id="register-password" name="password" type="password" autoComplete="new-password" required minLength="8" maxLength="72" value={form.password} onChange={update} placeholder="At least 8 characters" /></div>
              <div className="col-span-2 flex flex-col gap-1"><label className={labelClass} htmlFor="type">I want to</label><select className={`${inputClass} bg-white`} id="type" name="type" value={form.type} onChange={update}><option value="STUDENT">Learn as a student</option><option value="TEACHER">Teach as an instructor</option></select></div>
              {error && <p className="col-span-2 text-xs leading-5 text-rose-700" role="alert">{error}</p>}
              <button className="col-span-2 mt-1 h-10 rounded-lg bg-admin-blue text-sm font-bold text-white shadow-lg shadow-admin-blue/20 transition hover:bg-admin-accent disabled:cursor-wait disabled:opacity-70" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
            </div>
          </form>

          <p className="mt-4 text-center text-xs text-admin-muted">Already have an account? <a className="font-bold text-admin-blue hover:underline" href="/login" onClick={(event) => { event.preventDefault(); navigate('/login') }}>Sign in</a></p>
          <div className="my-4 flex items-center gap-3 text-[10px] font-semibold tracking-widest text-admin-muted"><span className="h-px flex-1 bg-admin-line" />OR<span className="h-px flex-1 bg-admin-line" /></div>
          <button className="flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-admin-ink transition hover:bg-admin-canvas" type="button" onClick={() => { window.location.assign(`${API_URL}/api/auth/google`) }}><GoogleMark />Sign up with Google</button>
        </section>
      </div>
    </main>
  )
}
