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
  const [avatar, setAvatar] = useState('/avatars/avatar-1.svg')
  const { form, update, submit, busy, error } = useAuthForm(
    { firstName: '', lastName: '', username: '', email: '', bio: '', password: '', type: 'STUDENT' },
    registerSchema,
    (fields) => register(fields, avatar),
    onSuccess,
  )
  return (
    <form onSubmit={submit}>
      <AvatarPicker value={avatar} onChange={setAvatar} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-4.5">
        <RegisterField
          label="First name"
          id="firstName"
          name="firstName"
          autoComplete="given-name"
          required
          maxLength="100"
          value={form.firstName}
          onChange={update}
          placeholder="First name"
        />
        <RegisterField
          label="Last name"
          id="lastName"
          name="lastName"
          autoComplete="family-name"
          required
          maxLength="100"
          value={form.lastName}
          onChange={update}
          placeholder="Last name"
        />
        <RegisterField
          label="Username"
          id="username"
          name="username"
          autoComplete="username"
          required
          minLength="3"
          maxLength="10"
          value={form.username}
          onChange={update}
          placeholder="3–10 characters"
        />
        <RegisterField
          label="Email address"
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
          label="Bio"
          id="bio"
          name="bio"
          autoComplete="off"
          maxLength="2000"
          value={form.bio}
          onChange={update}
          placeholder="Optional"
        />
        <RegisterField
          label="Password"
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength="8"
          maxLength="72"
          value={form.password}
          onChange={update}
          placeholder="At least 8 characters"
        />
        <div className="col-span-2 flex flex-col gap-1">
          <label className={labelClass} htmlFor="type">
            I want to
          </label>
          <select
            className={`${inputClass} bg-white`}
            id="type"
            name="type"
            value={form.type}
            onChange={update}
          >
            <option value="STUDENT">Learn as a student</option>
            <option value="TEACHER">Teach as an instructor</option>
          </select>
        </div>
        {error && (
          <p className="col-span-2 text-xs leading-5 text-rose-700" role="alert">
            {error}
          </p>
        )}
        <button
          className="col-span-2 mt-1 h-10 rounded-lg bg-admin-blue text-sm font-bold text-white shadow-lg shadow-admin-blue/20 transition hover:bg-admin-accent disabled:cursor-wait disabled:opacity-70"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </div>
    </form>
  )
}
