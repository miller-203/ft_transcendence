import { useLanguage } from '../../../context/LanguageContext'
import Modal from '../../../components/ui/Modal'
import { notify, reportError } from '../../../utils/notifications'
import { useState } from 'react'

import UserFields from './UserFields'
import AvatarPicker from '../../../components/features/auth/AvatarPicker'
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
  const { t, tError } = useLanguage()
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

  // Keep the dialog form in sync with the field that changed.
  function updateUserField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  // Build only the changed fields when editing; send all required fields when creating.
  async function saveUser(event) {
    event.preventDefault()
    setError('')
    const { avatar, ...fields } = form
    const changes = editing
      ? Object.fromEntries(Object.entries(fields).filter(([key, value]) => value !== initial[key]))
      : fields
    const parsed = (editing ? editUserSchema : registerSchema).safeParse(changes)
    if (!parsed.success) return notify(firstSchemaError(parsed.error))
    const payload = parsed.data
    if (!editing || avatar !== initial.avatar) payload.avatar = avatar
    if (!Object.keys(payload).length) return notify('No changes detected.')
    setBusy(true)
    try {
      await onSave(payload)
    } catch (err) {
      setError(reportError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      titleId="create-user-title"
      busy={busy}
      onClose={onClose}
      className="max-w-[570px] p-[27px] max-[700px]:p-[21px] max-[420px]:p-[18px]"
    >
      <div className="flex justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-[.14em] text-admin-muted">{t('userManagement')}</span>
          <h2 id="create-user-title" className="mb-1 mt-[7px] text-[23px] font-semibold tracking-tight">
            {editing ? t('editUser') : t('createAccount')}
          </h2>
          <p className="m-0 text-xs text-admin-ink">
            {editing
              ? t('updateUserProfile', { username: user.username })
              : t('addAccountDescription')}
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label={t('close')}
          className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-admin-mist text-xl text-admin-muted"
        >
          ×
        </button>
      </div>
      <form noValidate onSubmit={saveUser} className="mt-[23px]">
        <AvatarPicker
          value={form.avatar}
          onChange={(avatar) => setForm((current) => ({ ...current, avatar }))}
        />
        <UserFields user={user} canChangeType={canChangeType} form={form} update={updateUserField} />
        {error && (
          <p role="alert" className="mt-[14px] rounded-lg bg-red-100 px-3 py-2.5 text-[11px] text-red-800">
            {tError(error, 'genericError')}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2 border-t border-admin-line pt-[17px]">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-[35px] cursor-pointer rounded-lg border border-admin-line bg-white px-[13px] text-[11px] font-semibold text-admin-navy transition hover:border-admin-line hover:bg-admin-canvas"
          >
            {t('cancel')}
          </button>
          <button
            disabled={busy}
            className="min-h-[35px] cursor-pointer rounded-lg border border-admin-blue bg-admin-blue px-[13px] text-[11px] font-semibold text-white transition hover:border-blue-700 hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? t('savingEllipsis') : editing ? t('saveChanges') : t('createAccount')}
          </button>
        </div>
      </form>
    </Modal>
  )
}
