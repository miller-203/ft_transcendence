import { useState } from 'react'

import UserFields from './UserFields'
import AvatarPicker from '../auth/AvatarPicker'
import { firstSchemaError, registerSchema, editUserSchema } from '../../../utils/schemas/auth'

const initialForm = {
  bio: '',
  avatar: '/avatars/avatar-1.svg',
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  password: '',
  type: 'STUDENT',
}
export default function UserDialog({ canChangeType, user, onClose, onSave }) {
  const editing = Boolean(user.id)
  const initial = editing
    ? {
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        username: user.username,
        bio: user.bio ?? '',
        type: user.type,
        avatar: user.avatar,
      }
    : initialForm
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    const { avatar, ...fields } = form
    const changes = editing
      ? Object.fromEntries(Object.entries(fields).filter(([key, value]) => value !== initial[key]))
      : fields
    const parsed = (editing ? editUserSchema : registerSchema).safeParse(changes)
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

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-[18px] backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (!busy && event.target === event.currentTarget) onClose()
      }}
    >
      <section
        aria-labelledby="create-user-title"
        aria-modal="true"
        role="dialog"
        className="max-h-[calc(100svh-36px)] w-full max-w-[570px] overflow-auto rounded-[13px] border border-admin-line bg-white p-[27px] shadow-2xl max-[700px]:p-[21px] max-[420px]:p-[18px]"
      >
        <div className="flex justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold tracking-[.14em] text-admin-muted">USER MANAGEMENT</span>
            <h2 id="create-user-title" className="mb-1 mt-[7px] text-[23px] font-semibold tracking-tight">
              {editing ? 'Edit user' : 'Create account'}
            </h2>
            <p className="m-0 text-xs text-admin-ink">
              {editing
                ? `Update @${user.username}’s profile.`
                : 'Add a student or teacher account to LearnHub.'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close"
            className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-admin-mist text-xl text-admin-muted"
          >
            ×
          </button>
        </div>
        <form onSubmit={submit} className="mt-[23px]">
          <AvatarPicker
            value={form.avatar}
            onChange={(avatar) => setForm((current) => ({ ...current, avatar }))}
          />
          <UserFields user={user} canChangeType={canChangeType} form={form} update={update} />
          {error && (
            <p role="alert" className="mt-[14px] rounded-lg bg-red-100 px-3 py-2.5 text-[11px] text-red-800">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2 border-t border-admin-line pt-[17px]">
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="min-h-[35px] cursor-pointer rounded-lg border border-admin-line bg-white px-[13px] text-[11px] font-semibold text-admin-navy transition hover:border-admin-line hover:bg-admin-canvas"
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className="min-h-[35px] cursor-pointer rounded-lg border border-admin-blue bg-admin-blue px-[13px] text-[11px] font-semibold text-white transition hover:border-blue-700 hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              {busy ? 'Saving…' : editing ? 'Save changes' : 'Create account'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
