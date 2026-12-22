import { useLanguage } from '../../../context/LanguageContext'
import useAuthForm from '../hooks/useAuthForm'
import { login } from '../../../api/client'
import { loginSchema } from '../../../utils/schemas/auth'

export default function LoginForm({ onSuccess }) {
  const { t, tError } = useLanguage()
  const { form, updateField, submitForm, busy, error } = useAuthForm(
    { identifier: '', password: '' },
    loginSchema,
    login,
    onSuccess,
  )
  return (
    <form noValidate onSubmit={submitForm} className="flex flex-col gap-1.5">
      <label className="mt-1 text-xs font-bold text-admin-ink" htmlFor="identifier">
        {t('emailOrUsername')}
      </label>
      <input
        className="h-12 rounded-lg border border-slate-300 px-3.5 text-sm outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-4 focus:ring-admin-tint"
        id="identifier"
        name="identifier"
        autoComplete="username"
        required
        value={form.identifier}
        onChange={updateField}
        placeholder="you@example.com"
      />
      <label className="mt-1 text-xs font-bold text-admin-ink" htmlFor="password">
        {t('password')}
      </label>
      <input
        className="h-12 rounded-lg border border-slate-300 px-3.5 text-sm outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-4 focus:ring-admin-tint"
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        value={form.password}
        onChange={updateField}
        placeholder={t('enterPassword')}
      />

      {error && (
        <p className="col-span-2 text-xs leading-5 text-rose-700" role="alert">
          {tError(error, 'genericError')}
        </p>
      )}
      <button
        className="mt-3 h-12 rounded-lg bg-admin-blue text-sm font-bold text-white shadow-lg shadow-admin-blue/20 transition hover:-translate-y-px hover:bg-admin-accent disabled:cursor-wait disabled:opacity-70"
        type="submit"
        disabled={busy}
      >
        {busy ? t('signingIn') : t('signIn')}
      </button>
    </form>
  )
}
