import { useState } from 'react'

const initialForm = { firstName: '', lastName: '', username: '', email: '', password: '', type: 'STUDENT' }
const inputClass = 'mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100'

export default function CreateUserDialog({ onClose, onCreate }) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onCreate(form)
    } catch (err) {
      setError(err.message || 'Could not create this user.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="fixed inset-0 z-30 grid place-items-center bg-slate-950/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section aria-labelledby="create-user-title" aria-modal="true" role="dialog" className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
      <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-extrabold tracking-[.16em] text-violet-700">USER MANAGEMENT</p><h2 id="create-user-title" className="mt-2 text-2xl font-bold">Create a user</h2><p className="mt-1 text-sm text-slate-500">Add a student or teacher account to LearnHub.</p></div><button type="button" onClick={onClose} aria-label="Close" className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100">×</button></div>
      <form onSubmit={submit} className="mt-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-bold text-slate-700">First name<input className={inputClass} name="firstName" required maxLength="100" autoComplete="given-name" value={form.firstName} onChange={update} /></label>
          <label className="text-xs font-bold text-slate-700">Last name<input className={inputClass} name="lastName" required maxLength="100" autoComplete="family-name" value={form.lastName} onChange={update} /></label>
          <label className="text-xs font-bold text-slate-700">Username<input className={inputClass} name="username" required minLength="3" maxLength="10" pattern="[A-Za-z0-9_]+" autoComplete="off" value={form.username} onChange={update} /><span className="mt-1 block font-normal text-slate-400">3–10 letters, numbers, or underscores</span></label>
          <label className="text-xs font-bold text-slate-700">Email address<input className={inputClass} name="email" type="email" required maxLength="254" autoComplete="email" value={form.email} onChange={update} /></label>
          <label className="text-xs font-bold text-slate-700">Temporary password<input className={inputClass} name="password" type="password" required minLength="8" maxLength="72" autoComplete="new-password" value={form.password} onChange={update} /><span className="mt-1 block font-normal text-slate-400">At least 8 characters</span></label>
          <label className="text-xs font-bold text-slate-700">Account type<select className={`${inputClass} bg-white`} name="type" value={form.type} onChange={update}><option value="STUDENT">Student</option><option value="TEACHER">Teacher</option></select></label>
        </div>
        {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <div className="mt-7 flex justify-end gap-3"><button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600">Cancel</button><button disabled={busy} className="rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-60">{busy ? 'Creating…' : 'Create user'}</button></div>
      </form>
    </section>
  </div>
}
