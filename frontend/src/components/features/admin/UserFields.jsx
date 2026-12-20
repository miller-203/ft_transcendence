import { useLanguage } from '../../../context/LanguageContext'
const fieldClass =
  'mt-1.5 block h-[39px] w-full rounded-lg border border-admin-line bg-white px-2.5 text-xs text-admin-navy outline-none focus:border-admin-blue focus:ring-2 focus:ring-admin-mist'

export default function UserFields({ user, canChangeType, form, update }) {
  const { t } = useLanguage()
  const editing = Boolean(user.id)
  return (
    <div className="grid grid-cols-2 gap-[15px] max-[420px]:grid-cols-1">
      <label className="block text-[11px] font-semibold text-admin-muted">
        {t('firstName')}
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
        {t('lastName')}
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
        {t('username')}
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
          {t('usernameRules')}
        </small>
      </label>
      <label className="block text-[11px] font-semibold text-admin-muted">
        {t('emailAddress')}
        <input
          className={fieldClass}
          name="email"
          type="email"
          title={editing ? t('emailGoogleHint') : undefined}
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
          {t('password')}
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
            {t('minPassword')}
          </small>
        </label>
      )}
      <label className="block text-[11px] font-semibold text-admin-muted">
        {t('accountType')}
        <select
          className={fieldClass}
          name="type"
          disabled={!canChangeType}
          value={form.type}
          onChange={update}
        >
          <option value="STUDENT">{t('STUDENT')}</option>
          <option value="TEACHER">{t('teacher')}</option>
        </select>
      </label>
      <label className="col-span-full block text-[11px] font-semibold text-admin-muted">
        {t('bio')}
        <textarea
          className={fieldClass + ' min-h-20 py-2'}
          name="bio"
          maxLength={2000}
          placeholder={t('optional')}
          value={form.bio}
          onChange={update}
        />
      </label>
    </div>
  )
}
