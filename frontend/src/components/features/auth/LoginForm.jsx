import { showLoginError } from '../../../utils/loginError'
import useAuthForm from '../../../hooks/useAuthForm'
import { login } from '../../../api/client'
import { loginSchema } from '../../../utils/schemas/auth'

export default function LoginForm({ onSuccess }) {
  const { form, update, submit, busy, error } = useAuthForm(
    { identifier: '', password: '' },
    loginSchema,
    login,
    onSuccess,
  )
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-1.5">
      <label className="mt-1 text-xs font-bold text-admin-ink" htmlFor="identifier">
        Email or username
      </label>
      <input
        className="h-12 rounded-lg border border-slate-300 px-3.5 text-sm outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-4 focus:ring-admin-tint"
        id="identifier"
        name="identifier"
        autoComplete="username"
        required
        value={form.identifier}
        onChange={update}
        placeholder="you@example.com"
      />
      <label className="mt-1 text-xs font-bold text-admin-ink" htmlFor="password">
        Password
      </label>
      <input
        className="h-12 rounded-lg border border-slate-300 px-3.5 text-sm outline-none placeholder:text-admin-muted focus:border-admin-blue focus:ring-4 focus:ring-admin-tint"
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        value={form.password}
        onChange={update}
        placeholder="Enter your password"
      />
      {error && (
          <p className="col-span-2 text-xs leading-5 text-rose-700" role="alert">
            {error}
          </p>
        )}
      <button
        className="mt-3 h-12 rounded-lg bg-admin-blue text-sm font-bold text-white shadow-lg shadow-admin-blue/20 transition hover:-translate-y-px hover:bg-admin-accent disabled:cursor-wait disabled:opacity-70"
        type="submit"
        disabled={busy}
      >
        {busy ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
