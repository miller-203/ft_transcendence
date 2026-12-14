import { useState } from 'react'

const initialForm = { firstName: '', lastName: '', username: '', email: '', password: '', type: 'STUDENT' }
const fieldClass = 'mt-1.5 block h-[39px] w-full rounded-lg border border-neutral-200 bg-white px-2.5 text-xs text-neutral-900 outline-none focus:border-neutral-500 focus:ring-2 focus:ring-neutral-100'

export default function CreateUserDialog({ onClose, onCreate }) {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })) }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try { await onCreate(form) } catch (err) { setError(err.message || 'Could not create this user.') } finally { setBusy(false) }
  }

  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-[18px] backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section aria-labelledby="create-user-title" aria-modal="true" role="dialog" className="max-h-[calc(100svh-36px)] w-full max-w-[570px] overflow-auto rounded-[13px] border border-neutral-200 bg-white p-[27px] shadow-2xl max-[700px]:p-[21px] max-[420px]:p-[18px]">
      <div className="flex justify-between gap-4"><div><span className="text-[10px] font-bold tracking-[.14em] text-neutral-400">USER MANAGEMENT</span><h2 id="create-user-title" className="mb-1 mt-[7px] text-[23px] font-semibold tracking-tight">Create a user</h2><p className="m-0 text-xs text-neutral-500">Add a student or teacher account to LearnHub.</p></div><button type="button" onClick={onClose} aria-label="Close" className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-neutral-100 text-xl text-neutral-600">×</button></div>
      <form onSubmit={submit} className="mt-[23px]">
        <div className="grid grid-cols-2 gap-[15px] max-[420px]:grid-cols-1">
          <label className="block text-[10px] font-semibold text-neutral-600">First name<input className={fieldClass} name="firstName" required maxLength="100" autoComplete="given-name" value={form.firstName} onChange={update} /></label>
          <label className="block text-[10px] font-semibold text-neutral-600">Last name<input className={fieldClass} name="lastName" required maxLength="100" autoComplete="family-name" value={form.lastName} onChange={update} /></label>
          <label className="block text-[10px] font-semibold text-neutral-600">Username<input className={fieldClass} name="username" required minLength="3" maxLength="10" pattern="[A-Za-z0-9_]+" autoComplete="off" value={form.username} onChange={update} /><small className="mt-[5px] block text-[9px] font-normal text-neutral-400">3–10 letters, numbers, or underscores</small></label>
          <label className="block text-[10px] font-semibold text-neutral-600">Email address<input className={fieldClass} name="email" type="email" required maxLength="254" autoComplete="email" value={form.email} onChange={update} /></label>
          <label className="block text-[10px] font-semibold text-neutral-600">Temporary password<input className={fieldClass} name="password" type="password" required minLength="8" maxLength="72" autoComplete="new-password" value={form.password} onChange={update} /><small className="mt-[5px] block text-[9px] font-normal text-neutral-400">At least 8 characters</small></label>
          <label className="block text-[10px] font-semibold text-neutral-600">Account type<select className={fieldClass} name="type" value={form.type} onChange={update}><option value="STUDENT">Student</option><option value="TEACHER">Teacher</option></select></label>
        </div>
        {error && <p role="alert" className="mt-[14px] rounded-lg bg-red-50 px-3 py-2.5 text-[11px] text-red-800">{error}</p>}
        <div className="mt-6 flex justify-end gap-2 border-t border-neutral-200 pt-[17px]"><button type="button" onClick={onClose} className="min-h-[35px] cursor-pointer rounded-lg border border-neutral-200 bg-white px-[13px] text-[11px] font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50">Cancel</button><button disabled={busy} className="min-h-[35px] cursor-pointer rounded-lg border border-neutral-950 bg-neutral-950 px-[13px] text-[11px] font-semibold text-white transition hover:border-neutral-700 hover:bg-neutral-800 disabled:cursor-wait disabled:opacity-60">{busy ? 'Creating…' : 'Create user'}</button></div>
      </form>
    </section>
  </div>
}
