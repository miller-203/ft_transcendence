import { useLanguage } from '../../../context/LanguageContext'
import { Link } from 'react-router-dom'
import useAuthForm from '../hooks/useAuthForm'
import { register } from '../../../api/client'
import { registerSchema } from '../../../utils/schemas/auth'
import { useState } from 'react'
import AvatarPicker from '../../../components/features/auth/AvatarPicker'

const inputClass =
  'min-w-0 h-9 rounded-lg border border-slate-300 px-3 text-xs outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-2 focus:ring-admin-tint'
const labelClass = 'text-[11px] font-bold text-admin-ink'

// One small component keeps every registration field labelled and styled the same way.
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

// Render the fields that describe the new account's owner.
function PersonalDetailsFields({ form, updateField }) {
  const { t } = useLanguage()
  return (
    <>
      <RegisterField
        label={t('firstName')}
        id="firstName"
        name="firstName"
        autoComplete="given-name"
        required
        maxLength="100"
        value={form.firstName}
        onChange={updateField}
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
        onChange={updateField}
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
        onChange={updateField}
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
        onChange={updateField}
        placeholder="you@example.com"
      />
      <RegisterField
        label={t('bio')}
        id="bio"
        name="bio"
        autoComplete="off"
        maxLength="2000"
        value={form.bio}
        onChange={updateField}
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
        onChange={updateField}
        placeholder={t('minPassword')}
      />
    </>
  )
}

// Let the user choose whether to join as a student or teacher.
function AccountTypeField({ value, onChange }) {
  const { t } = useLanguage()
  return (
    <div className="col-span-2 flex flex-col gap-1">
      <label className={labelClass} htmlFor="type">
        {t('iWantTo')}
      </label>
      <select
        className={`${inputClass} bg-white`}
        id="type"
        name="type"
        value={value}
        onChange={onChange}
      >
        <option value="STUDENT">{t('learnAsStudent')}</option>
        <option value="TEACHER">{t('teachAsInstructor')}</option>
      </select>
    </div>
  )
}

// Ask for the required privacy-policy acceptance and show its validation message.
function PrivacyPolicyConsent({ accepted, showError, onChange }) {
  const { t } = useLanguage()
  return (
    <div className="col-span-2 text-xs text-admin-ink">
      <div className="flex items-center gap-2">
        <input
          id="privacy"
          name="privacy"
          type="checkbox"
          required
          checked={accepted}
          aria-invalid={showError}
          aria-describedby={showError ? 'privacy-error' : undefined}
          className="size-4 shrink-0 cursor-pointer accent-admin-blue"
          onChange={onChange}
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
      {showError && (
        <p id="privacy-error" role="alert" className="mt-1 text-rose-700">
          {t('privacyRequired')}
        </p>
      )}
    </div>
  )
}

export default function RegisterForm({ onSuccess }) {
  const { t, tError } = useLanguage()
  const [accepted, setAccepted] = useState(false)
  const [showPrivacyError, setShowPrivacyError] = useState(false)
  const [avatar, setAvatar] = useState('/avatars/avatar-1.svg')
  const { form, updateField, submitForm, busy, error } = useAuthForm(
    { firstName: '', lastName: '', username: '', email: '', bio: '', password: '', type: 'STUDENT' },
    registerSchema,
    (fields) => register({ ...fields, privacyAccepted: accepted }, avatar),
    onSuccess,
  )

  // Ask for privacy-policy acceptance before sending the registration request.
  function handleRegisterSubmit(event) {
    if (!accepted) {
      event.preventDefault()
      setShowPrivacyError(true)
      event.currentTarget.elements.privacy.focus()
      return
    }
    submitForm(event)
  }

  // Clear the warning immediately after the user accepts the policy.
  function handlePrivacyAcceptance(event) {
    setAccepted(event.target.checked)
    setShowPrivacyError(false)
  }

  return (
    <form noValidate onSubmit={handleRegisterSubmit}>
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-4.5">
        <PersonalDetailsFields form={form} updateField={updateField} />
        <AccountTypeField value={form.type} onChange={updateField} />
        <PrivacyPolicyConsent
          accepted={accepted}
          showError={showPrivacyError}
          onChange={handlePrivacyAcceptance}
        />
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
      <p className="mt-4 text-center text-xs text-admin-muted">
        {t('alreadyAccount')}{' '}
        <Link className="font-bold text-admin-blue hover:underline" to="/login">
          {t('login')}
        </Link>
      </p>
    </form>
  )
}
