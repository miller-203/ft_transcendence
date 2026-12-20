import { useLanguage } from '../../../context/LanguageContext'
import { Link } from 'react-router-dom'
import AuthOptions from './AuthOptions'
import useAuthForm from '../../../hooks/useAuthForm'
import { register } from '../../../api/client'
import { registerSchema } from '../../../utils/schemas/auth'
import { useState } from 'react'
import AvatarPicker from './AvatarPicker'
const inputClass =
  'min-w-0 h-9 rounded-lg border border-slate-300 px-3 text-xs outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-2 focus:ring-admin-tint'
const labelClass = 'text-[11px] font-bold text-admin-ink'

function RegisterField({ label, id, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      <label className={labelClass} htmlFor={id}>
        {label}
      </label>
      <input className={inputClass} id={id} {...props} />
    </div>
  )
}

export default function RegisterForm({ onSuccess }) {
  const { t, tError } = useLanguage()
  const [accepted, setAccepted] = useState(false)
  const [showPrivacyError, setShowPrivacyError] = useState(false)
  const [avatar, setAvatar] = useState('/avatars/avatar-1.svg')
  const { form, update, submit, busy, error } = useAuthForm(
    { firstName: '', lastName: '', username: '', email: '', bio: '', password: '', type: 'STUDENT' },
    registerSchema,
    (fields) => register({ ...fields, privacyAccepted: accepted }, avatar),
    onSuccess,
  )
  function handleRegister(event) {
    if (!accepted) {
      event.preventDefault()
      setShowPrivacyError(true)
      event.currentTarget.elements.privacy.focus()
      return
    }
    submit(event)
  }

  return (
    <>
      <form noValidate onSubmit={handleRegister}>
        <AvatarPicker value={avatar} onChange={setAvatar} />
        <div className="grid grid-cols-2 gap-x-3 gap-y-4.5">
          <RegisterField
            label={t('firstName')}
            id="firstName"
            name="firstName"
            autoComplete="given-name"
            required
            maxLength="100"
            value={form.firstName}
            onChange={update}
            placeholder={t('firstName')}
          />
          <RegisterField
            label={t('lastName')}
            id="lastName"
            name="lastName"
            autoComplete="family-name"
            required
            maxLength="100"
            value={form.lastName}
            onChange={update}
            placeholder={t('lastName')}
          />
          <RegisterField
            label={t('username')}
            id="username"
            name="username"
            autoComplete="username"
            required
            minLength="3"
            maxLength="10"
            value={form.username}
            onChange={update}
            placeholder={t('usernameLength')}
          />
          <RegisterField
            label={t('emailAddress')}
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength="254"
            value={form.email}
            onChange={update}
            placeholder="you@example.com"
          />
          <RegisterField
            label={t('bio')}
            id="bio"
            name="bio"
            autoComplete="off"
            maxLength="2000"
            value={form.bio}
            onChange={update}
            placeholder={t('optional')}
          />
          <RegisterField
            label={t('password')}
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength="8"
            maxLength="72"
            value={form.password}
            onChange={update}
            placeholder={t('minPassword')}
          />
<<<<<<< HEAD
          <input type="hidden" name="type" value="STUDENT" />
          <p className="col-span-2 text-[11px] text-admin-muted">
            New accounts start as student accounts. An administrator can assign teacher access.
          </p>
=======
          <div className="col-span-2 flex flex-col gap-1">
            <label className={labelClass} htmlFor="type">
              {t('iWantTo')}
            </label>
            <select
              className={`${inputClass} bg-white`}
              id="type"
              name="type"
              value={form.type}
              onChange={update}
            >
              <option value="STUDENT">{t('learnAsStudent')}</option>
              <option value="TEACHER">{t('teachAsInstructor')}</option>
            </select>
          </div>
>>>>>>> main

          <div className="col-span-2 text-xs text-admin-ink">
            <div className="flex items-center gap-2">
              <input
                id="privacy"
                name="privacy"
                type="checkbox"
                required
                checked={accepted}
                aria-invalid={showPrivacyError}
                aria-describedby={showPrivacyError ? 'privacy-error' : undefined}
                className="size-4 shrink-0 cursor-pointer accent-admin-blue"
                onChange={(event) => {
                  setAccepted(event.target.checked)
                  setShowPrivacyError(false)
                }}
              />
              <label htmlFor="privacy" className="cursor-pointer leading-5">
                {t('agreeTo')}{' '}
                <Link
                  to="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-admin-blue underline underline-offset-2"
                >
                  {t('privacyPolicy')}
                </Link>
              </label>
            </div>
            {showPrivacyError && (
              <p id="privacy-error" role="alert" className="mt-1 text-rose-700">
                {t('privacyRequired')}
              </p>
            )}
          </div>
          {error && !showPrivacyError && (
            <p className="col-span-2 text-xs leading-5 text-rose-700" role="alert">
              {tError(error, 'genericError')}
            </p>
          )}
          <button
            className="col-span-2 mt-1 h-10 rounded-lg bg-admin-blue text-sm font-bold text-white shadow-lg shadow-admin-blue/20 transition hover:bg-admin-accent disabled:cursor-wait disabled:opacity-70"
            type="submit"
            disabled={busy}
          >
            {busy ? t('creatingAccount') : t('createAccount')}
          </button>
        </div>
      </form>
      <AuthOptions registering googleDisabled={!accepted || busy} />
    </>
  )
}
