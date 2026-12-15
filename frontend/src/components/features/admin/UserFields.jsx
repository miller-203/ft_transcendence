const fieldClass =
  'mt-1.5 block h-[39px] w-full rounded-lg border border-admin-line bg-white px-2.5 text-xs text-admin-navy outline-none focus:border-admin-blue focus:ring-2 focus:ring-admin-mist'

export default function UserFields({ user, canChangeType, form, update }) {
  const editing = Boolean(user.id)
  return (
    <div className="grid grid-cols-2 gap-[15px] max-[420px]:grid-cols-1">
      <label className="block text-[11px] font-semibold text-admin-muted">
        First name
        <input
          className={fieldClass}
          name="firstName"
          required
          maxLength="100"
          autoComplete="given-name"
          value={form.firstName}
          onChange={update}
        />
      </label>
      <label className="block text-[11px] font-semibold text-admin-muted">
        Last name
        <input
          className={fieldClass}
          name="lastName"
          required
          maxLength="100"
          autoComplete="family-name"
          value={form.lastName}
          onChange={update}
        />
      </label>
      <label className="block text-[11px] font-semibold text-admin-muted">
        Username
        <input
          className={fieldClass}
          name="username"
          required
          maxLength="10"
          autoComplete="off"
          value={form.username}
          onChange={update}
        />
        <small className="mt-[5px] block text-[11px] font-normal text-admin-muted">
          3–10 letters, numbers, or underscores
        </small>
      </label>
      <label className="block text-[11px] font-semibold text-admin-muted">
        Email address
        <input
          className={fieldClass}
          name="email"
          type="email"
          title={editing ? 'Email is used for Google sign-in' : undefined}
          required
          maxLength="254"
          autoComplete="email"
          readOnly={editing}
          value={editing ? user.email : form.email}
          onChange={update}
        />
      </label>
      {!editing && (
        <label className="block text-[11px] font-semibold text-admin-muted">
          Password
          <input
            className={fieldClass}
            name="password"
            type="password"
            required
            minLength="8"
            maxLength="72"
            autoComplete="new-password"
            value={form.password}
            onChange={update}
          />
          <small className="mt-[5px] block text-[11px] font-normal text-admin-muted">
            At least 8 characters
          </small>
        </label>
      )}
      <label className="block text-[11px] font-semibold text-admin-muted">
        Account type
        <select
          className={fieldClass}
          name="type"
          disabled={!canChangeType}
          value={form.type}
          onChange={update}
        >
          <option value="STUDENT">Student</option>
          <option value="TEACHER">Teacher</option>
        </select>
      </label>
      <label className="col-span-full block text-[11px] font-semibold text-admin-muted">
        Bio
        <textarea
          className={fieldClass + ' min-h-20 py-2'}
          name="bio"
          maxLength={2000}
          placeholder="Optional"
          value={form.bio}
          onChange={update}
        />
      </label>
    </div>
  )
}
