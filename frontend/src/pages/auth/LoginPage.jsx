import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, TextField } from '../../components/ui'
import { homePathFor, saveAuthSession } from '../../config/authStorage'
import { API_URL } from '../../config/env'
import { useLanguage } from '../../context/LanguageContext'
import { bannedMessage } from '../../utils/loginError'
import { firstSchemaError, loginSchema } from '../../utils/schemas/auth'
import AuthPageLayout from './components/AuthPageLayout'

const inputClass =
  'h-12 rounded-lg border border-slate-300 ps-3.5 text-sm outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-4 focus:ring-admin-tint'

export default function LoginPage() {
  const { t, tError } = useLanguage()
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (busy) return
    setError('')

    const result = loginSchema.safeParse({ identifier, password })
    if (!result.success) {
      setError(firstSchemaError(result.error))
      return
    }

    setBusy(true)
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result.data),
      }).catch(() => null)

      if (!response) {
        setError('Could not reach the server. Check your connection and try again.')
        return
      }
      if (response.status === 401) {
        setError('Login failed. Please check your email or username and password.')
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
      if (response.status === 403 && data.error === bannedMessage) {
        setError(bannedMessage)
        return
      }
      if (!response.ok || !data.user?.id) throw new Error(`Unexpected login response (${response.status})`)

      saveAuthSession(data.user)
      navigate(homePathFor(data.user.role), { replace: true })
    } catch {
      setError('Unable to complete your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthPageLayout
      titleId="login-title"
      minHeightClassName="md:min-h-[min(760px,calc(100svh-3rem))]"
      contentClassName="max-w-lg px-6 py-7 sm:px-10 md:px-12 md:py-8"
      eyebrow={t('learnSomethingNew')}
      title={t('loginPromoTitle')}
      description={t('loginPromoDescription')}
    >
      <p className="mb-2 text-[11px] font-extrabold tracking-[0.16em] text-admin-blue">{t('welcomeBack')}</p>
      <h1 id="login-title" className="text-3xl font-bold tracking-tight text-admin-navy sm:text-4xl">
        {t('signInAccount')}
      </h1>
      <p className="mb-8 mt-2 text-sm text-admin-muted">{t('loginSubtitle')}</p>

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-1.5">
        <TextField
          wrapperClassName="mt-1"
          className={`${inputClass} pe-3.5`}
          label={t('emailOrUsername')}
          id="identifier"
          name="identifier"
          autoComplete="username"
          required
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="you@example.com"
        />

        <div className="relative">
          <TextField
            wrapperClassName="mt-1"
            className={`${inputClass} pe-24`}
            label={t('password')}
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t('enterPassword')}
          />
          <button
            type="button"
            className="absolute bottom-0 end-0 h-12 px-3.5 text-xs font-bold text-admin-blue hover:underline"
            aria-controls="password"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? t('hidePassword') : t('showPassword')}
          </button>
        </div>

        {error && (
          <p className="text-xs leading-5 text-rose-700" role="alert">
            {tError(error, 'genericError')}
          </p>
        )}

        <Button
          className="mt-3 h-12 rounded-lg bg-admin-blue text-sm font-bold text-white shadow-lg shadow-admin-blue/20 transition hover:-translate-y-px hover:bg-admin-accent disabled:cursor-wait disabled:opacity-70"
          type="submit"
          disabled={busy}
        >
          {busy ? t('signingIn') : t('signIn')}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs text-admin-muted">
        {t('newToLearnHub')}{' '}
        <Link className="font-bold text-admin-blue hover:underline" to="/register">
          {t('createAnAccount')}
        </Link>
      </p>
    </AuthPageLayout>
  )
}
