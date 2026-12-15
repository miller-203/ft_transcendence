import { useState } from 'react'

import AvatarPicker from '../auth/AvatarPicker'
import { firstSchemaError, registerSchema } from '../../../utils/schemas/auth'

const editSchema = registerSchema.omit({ password: true, email: true }).partial()
const initialForm = { bio: '', avatar: '/avatars/avatar-1.svg', firstName: '', lastName: '', username: '', email: '', password: '', type: 'STUDENT' }
const fieldClass = 'mt-1.5 block h-[39px] w-full rounded-lg border border-admin-line bg-white px-2.5 text-xs text-admin-navy outline-none focus:border-admin-blue focus:ring-2 focus:ring-admin-mist'

export default function UserDialog({ canChangeType, user, onClose, onSave }) {
  const editing = Boolean(user.id)
  const initial = editing ? {
    firstName: user.firstName ?? '', lastName: user.lastName ?? '',
    username: user.username, bio: user.bio ?? '', type: user.type, avatar: user.avatar,
  } : initialForm
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })) }

  async function submit(event) {
    event.preventDefault()
    setError('')
    const { avatar, ...fields } = form
    const changes = editing
      ? Object.fromEntries(Object.entries(fields).filter(([key, value]) => value !== initial[key]))
      : fields
    const parsed = (editing ? editSchema : registerSchema).safeParse(changes)
    if (!parsed.success) return setError(firstSchemaError(parsed.error))
    const payload = parsed.data
    if (!editing || avatar !== initial.avatar) payload.avatar = avatar
    if (!Object.keys(payload).length) return setError('No changes detected.')
    setBusy(true)
    try {
      await onSave(payload)
    } catch (err) {
      setError(err.message || 'Could not save this user.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-[18px] backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (!busy && event.target === event.currentTarget) onClose() }}>
    <section aria-labelledby="create-user-title" aria-modal="true" role="dialog" className="max-h-[calc(100svh-36px)] w-full max-w-[570px] overflow-auto rounded-[13px] border border-admin-line bg-white p-[27px] shadow-2xl max-[700px]:p-[21px] max-[420px]:p-[18px]">
      <div className="flex justify-between gap-4"><div><span className="text-[11px] font-bold tracking-[.14em] text-admin-muted">USER MANAGEMENT</span><h2 id="create-user-title" className="mb-1 mt-[7px] text-[23px] font-semibold tracking-tight">{editing ? 'Edit user' : 'Create account'}</h2><p className="m-0 text-xs text-admin-ink">{editing ? `Update @${user.username}’s profile.` : 'Add a student or teacher account to LearnHub.'}</p></div><button type="button" disabled={busy} onClick={onClose} aria-label="Close" className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-admin-mist text-xl text-admin-muted">×</button></div>
      <form onSubmit={submit} className="mt-[23px]">
        <AvatarPicker value={form.avatar} onChange={(avatar) => setForm((current) => ({ ...current, avatar }))} />
        <div className="grid grid-cols-2 gap-[15px] max-[420px]:grid-cols-1">
          <label className="block text-[11px] font-semibold text-admin-muted">First name<input className={fieldClass} name="firstName" required maxLength="100" autoComplete="given-name" value={form.firstName} onChange={update} /></label>
          <label className="block text-[11px] font-semibold text-admin-muted">Last name<input className={fieldClass} name="lastName" required maxLength="100" autoComplete="family-name" value={form.lastName} onChange={update} /></label>
          <label className="block text-[11px] font-semibold text-admin-muted">Username<input className={fieldClass} name="username" required maxLength="10" autoComplete="off" value={form.username} onChange={update} /><small className="mt-[5px] block text-[11px] font-normal text-admin-muted">3–10 letters, numbers, or underscores</small></label>
          <label className="block text-[11px] font-semibold text-admin-muted">Email address<input className={fieldClass} name="email" type="email" title={editing ? "Email is used for Google sign-in" : undefined} required maxLength="254" autoComplete="email" readOnly={editing} value={editing ? user.email : form.email} onChange={update} /></label>
          {!editing && <label className="block text-[11px] font-semibold text-admin-muted">Password<input className={fieldClass} name="password" type="password" required minLength="8" maxLength="72" autoComplete="new-password" value={form.password} onChange={update} /><small className="mt-[5px] block text-[11px] font-normal text-admin-muted">At least 8 characters</small></label>}
          <label className="block text-[11px] font-semibold text-admin-muted">Account type<select className={fieldClass} name="type" disabled={!canChangeType} value={form.type} onChange={update}><option value="STUDENT">Student</option><option value="TEACHER">Teacher</option></select></label>
          <label className="col-span-full block text-[11px] font-semibold text-admin-muted">Bio
            <textarea className={fieldClass + ' min-h-20 py-2'} name="bio" maxLength={2000} placeholder="Optional" value={form.bio} onChange={update} />
          </label>
        </div>
        {error && <p role="alert" className="mt-[14px] rounded-lg bg-red-100 px-3 py-2.5 text-[11px] text-red-800">{error}</p>}
        <div className="mt-6 flex justify-end gap-2 border-t border-admin-line pt-[17px]"><button type="button" disabled={busy} onClick={onClose} className="min-h-[35px] cursor-pointer rounded-lg border border-admin-line bg-white px-[13px] text-[11px] font-semibold text-admin-navy transition hover:border-admin-line hover:bg-admin-canvas">Cancel</button><button disabled={busy} className="min-h-[35px] cursor-pointer rounded-lg border border-admin-blue bg-admin-blue px-[13px] text-[11px] font-semibold text-white transition hover:border-blue-700 hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60">{busy ? 'Saving…' : editing ? 'Save changes' : 'Create account'}</button></div>
      </form>
    </section>
  </div>
}
