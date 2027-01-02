import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, SelectField, TextField } from '../../components/ui'
import { saveAuthSession } from '../../config/authStorage'
import { API_URL } from '../../config/env'
import { useLanguage } from '../../context/LanguageContext'
import { firstSchemaError, registerSchema } from '../../utils/schemas/auth'
import AuthPageLayout from './components/AuthPageLayout'

const inputClass =
  'min-w-0 h-9 rounded-lg border border-slate-300 px-3 text-xs outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-2 focus:ring-admin-tint'

const emptyForm = {
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  bio: '',
  password: '',
  type: 'STUDENT',
}

export default function RegisterPage() {
  const { t, tError } = useLanguage()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [accepted, setAccepted] = useState(false)
  const [privacyError, setPrivacyError] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Each input's `name` matches its key in the form.
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    setError('')

    if (!accepted) {
      setPrivacyError(true)
      e.currentTarget.elements.privacy.focus()
      return
    }

    const result = registerSchema.safeParse(form)
    if (!result.success) {
      setError(firstSchemaError(result.error))
      return
    }

    setBusy(true)
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...result.data, privacyAccepted: accepted, avatar: '/avatars/avatar-1.svg' }),
      }).catch(() => null)

      if (!response) {
        setError('Could not reach the server. Check your connection and try again.')
        return
      }
      if (response.status === 409) {
        setError('Username or email already exists.')
        return
      }
      if (response.status === 400) {
        setError('Please check the information you entered.')
        return
      }
      if (response.status === 429) {
        setError('Too many attempts. Please wait a minute and try again.')
        return
      }

      const data = await response.json()
      if (!response.ok || !data.user?.id) throw new Error(`Unexpected register response (${response.status})`)

      saveAuthSession(data.user)
      navigate('/dashboard')
    } catch {
      setError('Unable to complete your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthPageLayout
      titleId="register-title"
      minHeightClassName="md:min-h-[min(820px,calc(100svh-3rem))]"
      contentClassName="max-w-xl px-5 py-5 sm:px-8 md:px-10"
      eyebrow={t('growAtOwnPace')}
      title={t('registerPromoTitle')}
      description={t('registerPromoDescription')}
      decoration="bottom"
    >
      <p className="mb-1 text-[10px] font-extrabold tracking-[0.16em] text-admin-blue">{t('getStartedUpper')}</p>
      <h1 id="register-title" className="mb-8 mt-2 text-2xl font-bold tracking-tight text-admin-navy sm:text-3xl">
        {t('createYourAccount')}
      </h1>

      <form noValidate onSubmit={handleSubmit} className="grid grid-cols-2 gap-x-3 gap-y-4.5">
        <TextField
          wrapperClassName="gap-1"
          className={inputClass}
          label={t('firstName')}
          id="firstName"
          name="firstName"
          autoComplete="given-name"
          required
          maxLength="100"
          value={form.firstName}
          onChange={handleChange}
          placeholder={t('firstName')}
        />
        <TextField
          wrapperClassName="gap-1"
          className={inputClass}
          label={t('lastName')}
          id="lastName"
          name="lastName"
          autoComplete="family-name"
          required
          maxLength="100"
          value={form.lastName}
          onChange={handleChange}
          placeholder={t('lastName')}
        />
        <TextField
          wrapperClassName="gap-1"
          className={inputClass}
          label={t('username')}
          id="username"
          name="username"
          autoComplete="username"
          required
          minLength="3"
          maxLength="10"
          value={form.username}
          onChange={handleChange}
          placeholder={t('usernameLength')}
        />
        <TextField
          wrapperClassName="gap-1"
          className={inputClass}
          label={t('emailAddress')}
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength="254"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
        />
        <TextField
          wrapperClassName="gap-1"
          className={inputClass}
          label={t('bio')}
          id="bio"
          name="bio"
          autoComplete="off"
          maxLength="2000"
          value={form.bio}
          onChange={handleChange}
          placeholder={t('optional')}
        />
        <TextField
          wrapperClassName="gap-1"
          className={inputClass}
          label={t('password')}
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength="8"
          maxLength="72"
          value={form.password}
          onChange={handleChange}
          placeholder={t('minPassword')}
        />

        <div className="col-span-2">
          <SelectField
            wrapperClassName="gap-1"
            className={`${inputClass} bg-white`}
            label={t('iWantTo')}
            id="type"
            name="type"
            value={form.type}
            onChange={handleChange}
          >
            <option value="STUDENT">{t('learnAsStudent')}</option>
            <option value="TEACHER">{t('teachAsInstructor')}</option>
          </SelectField>
        </div>

        <div className="col-span-2 text-xs text-admin-ink">
          <div className="flex items-center gap-2">
            <input
              id="privacy"
              name="privacy"
              type="checkbox"
              required
              checked={accepted}
              aria-invalid={privacyError}
              aria-describedby={privacyError ? 'privacy-error' : undefined}
              className="size-4 shrink-0 cursor-pointer accent-admin-blue"
              onChange={(e) => {
                setAccepted(e.target.checked)
                setPrivacyError(false)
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
          {privacyError && (
            <p id="privacy-error" role="alert" className="mt-1 text-rose-700">
              {t('privacyRequired')}
            </p>
          )}
        </div>

        {error && (
          <p className="col-span-2 text-xs leading-5 text-rose-700" role="alert">
            {tError(error, 'genericError')}
          </p>
        )}

        <Button
          className="col-span-2 mt-1 h-10 rounded-lg bg-admin-blue text-sm font-bold text-white shadow-lg shadow-admin-blue/20 transition hover:bg-admin-accent disabled:cursor-wait disabled:opacity-70"
          type="submit"
          disabled={busy}
        >
          {busy ? t('creatingAccount') : t('createAccount')}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-admin-muted">
        {t('alreadyAccount')}{' '}
        <Link className="font-bold text-admin-blue hover:underline" to="/login">
          {t('login')}
        </Link>
      </p>
    </AuthPageLayout>
  )
}
