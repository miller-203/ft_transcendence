import { useState } from 'react'
import { API_URL, authRequest } from '../../api/client'
import AuthPromoPanel from '../../components/features/auth/AuthPromoPanel'
import GoogleMark from '../../components/ui/GoogleMark'
import BrandLink from '../../components/ui/BrandLink'
import useAuth from '../../hooks/useAuth'
import { firstSchemaError, registerSchema } from '../../utils/schemas/auth'

const inputClass = 'h-9 rounded-lg border border-slate-200 px-3 text-xs outline-none placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100'
const labelClass = 'text-[11px] font-bold text-slate-700'

export default function RegisterPage({ navigate }) {
  const { signIn } = useAuth()
  const [form, setForm] = useState({ avatar: null, firstName: '', lastName: '', username: '', email: '', bio: '', password: '', type: 'STUDENT' })
  const [avatarPreview, setAvatarPreview] = useState('')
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
      signIn(result.token, result.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-svh w-full place-items-center overflow-hidden bg-slate-100 p-4 sm:p-6">
      <div className="grid h-auto max-h-[calc(100svh-2rem)] w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-slate-900/10 md:h-[min(820px,calc(100svh-3rem))] md:grid-cols-[1fr_.95fr]">
        <AuthPromoPanel eyebrow="GROW AT YOUR OWN PACE" title="Make learning part of your story." description="Find a path that fits you, and take the next step with LearnHub." decoration="bottom" />
        <section className="mx-auto flex w-full max-w-xl flex-col justify-center px-5 py-5 text-left sm:px-8 md:px-10" aria-labelledby="register-title">
          <BrandLink navigate={navigate} className="mb-4" />
          <p className="mb-1 text-[10px] font-extrabold tracking-[0.16em] text-violet-700">GET STARTED</p>
          <h1 id="register-title" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl mb-8 mt-2">Create your account</h1>
          <form onSubmit={submit}>
            <div className="flex flex-col items-center justify-center align-center mb-6 gap-3">
              <label className={labelClass}>Avatar</label>

              <label
                htmlFor="avatar"
                className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-dashed border-gray-400 cursor-pointer hover:border-blue-500 transition group"
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Avatar preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-500">
                    <span className="text-2xl">+</span>
                    <span className="text-xs">Upload</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs transition">
                  Change
                </div>
              </label>

              <input
                type="file"
                id="avatar"
                name="avatar"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setForm((current) => ({ ...current, avatar: file }))
                    setAvatarPreview(URL.createObjectURL(file))
                  }
                }}
              />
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
              <button className="col-span-2 mt-1 h-10 rounded-lg bg-violet-700 text-sm font-bold text-white shadow-lg shadow-violet-700/20 transition hover:bg-violet-800 disabled:cursor-wait disabled:opacity-70" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
            </div>
          </form>

          <p className="mt-4 text-center text-xs text-slate-500">Already have an account? <a className="font-bold text-violet-700 hover:underline" href="/login" onClick={(event) => { event.preventDefault(); navigate('/login') }}>Sign in</a></p>
          <div className="my-4 flex items-center gap-3 text-[10px] font-semibold tracking-widest text-slate-400"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div>
          <button className="flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition hover:bg-slate-50" type="button" onClick={() => { window.location.assign(`${API_URL}/api/auth/google`) }}><GoogleMark />Sign up with Google</button>
        </section>
      </div>
    </main>
  )
}
