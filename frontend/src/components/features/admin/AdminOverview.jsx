import { useLanguage } from '../../../context/LanguageContext'
import LoginChart from './LoginChart'

const panelClass =
  'min-w-0 rounded-[11px] border border-admin-line bg-white p-[21px] transition shadow-sm hover:shadow-md max-[700px]:p-4'
const headingClass = 'flex items-start justify-between gap-3'
const headingTitleClass = 'm-0 text-lg font-semibold'
const headingSubClass = 'mt-[5px] text-[11px] text-admin-muted'
const iconClass =
  'grid h-[30px] w-[30px] place-items-center rounded-lg bg-admin-mist text-[15px] text-admin-muted'
const textButtonClass =
  'cursor-pointer border-0 bg-transparent text-[11px] font-semibold text-admin-accent hover:text-admin-navy'

function MetricCard({ label, value, note, icon }) {
  return (
    <article className="relative rounded-[11px] border px-4 py-3 transition shadow-sm hover:shadow-md border-admin-line bg-white text-admin-navy">
      <div className="flex items-center justify-between text-xs font-medium max-[700px]:text-[11px] text-admin-ink">
        <span>{label}</span>
        <span className="absolute end-4 top-1/2 -translate-y-1/2 grid h-[31px] w-[31px] place-items-center rounded-lg border text-base max-[700px]:h-[26px] max-[700px]:w-[26px] max-[700px]:text-[13px] border-blue-200 bg-admin-tint text-admin-accent">
          {icon}
        </span>
      </div>
      <strong className="mt-1 block text-[28px] font-semibold leading-none tracking-[-1.1px]">
        {value ?? '—'}
      </strong>
      <span className="mt-1 block text-[11px] max-[700px]:text-[11px] text-admin-muted">{note}</span>
    </article>
  )
}

export default function AdminOverview({ overview, logins, onNavigate }) {
  const { t, tr, language } = useLanguage()
  const total = overview?.totalUsers || 0
  const regularUsers = Math.max(0, total - (overview?.admins || 0) - (overview?.moderators || 0))
  const roles = [
    { label: 'Regular users', value: regularUsers, dot: 'bg-admin-navy' },
    { label: 'Moderators', value: overview?.moderators || 0, dot: 'bg-admin-blue' },
    { label: 'Admins', value: overview?.admins || 0, dot: 'bg-blue-400' },
  ]
  return (
    <div className="grid gap-[27px] max-[700px]:gap-[21px]">
      <section
        className="grid grid-cols-[minmax(215px,26%)_1fr] gap-4 max-[900px]:grid-cols-1"
        aria-label={t('communityMetrics')}
      >
        <div className="grid gap-3 max-[900px]:grid-cols-2 max-[450px]:grid-cols-1">
          <MetricCard label={t('totalUsers')} value={overview?.totalUsers} note={t('registeredAccounts')} icon="♙" />
          <MetricCard
            label={t('activeUsers')}
            value={overview?.activeUsers}
            note={t('goodStanding')}
            icon="↗"
          />
        </div>
        <LoginChart data={logins} />
      </section>

      <section className="-mb-[15px] flex items-center justify-between gap-3 max-[420px]:items-start">
        <div>
          <h2 className="m-0 text-xl font-semibold tracking-tight max-[700px]:text-sm">{t('communityOverview')}</h2>
          <p className="mt-[5px] text-[11px] text-admin-muted max-[700px]:max-w-[250px] max-[700px]:text-[11px] max-[700px]:leading-relaxed">
            {t('liveTotals')}
          </p>
        </div>
        <button className={textButtonClass} onClick={() => onNavigate('Users')}>
          {t('manageUsers')} <span className="ms-1">{language === 'ar' ? '←' : '→'}</span>
        </button>
      </section>
      <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)] gap-[13px] max-[1100px]:grid-cols-1">
        <article className={`${panelClass} min-h-[225px]`}>
          <div className={headingClass}>
            <div>
              <h3 className={headingTitleClass}>{t('accessRoles')}</h3>
              <p className={headingSubClass}>{t('accessRolesNote')}</p>
            </div>
            <span className={iconClass}>◉</span>
          </div>
          <div className="mb-3 mt-6 flex items-baseline gap-2">
            <strong className="text-[25px] font-semibold tracking-tight">
              {overview?.totalUsers ?? '—'}
            </strong>
            <span className="text-[11px] text-admin-muted">{t('totalAccounts')}</span>
          </div>
          <div
            className="flex h-2 w-full gap-[3px] overflow-hidden rounded-full bg-admin-mist"
            aria-hidden="true"
          >
            <span
              className="h-full min-w-0 rounded-full bg-admin-navy"
              style={{ width: `${total ? (regularUsers / total) * 100 : 0}%` }}
            />
            <span
              className="h-full min-w-0 rounded-full bg-admin-blue"
              style={{ width: `${total ? ((overview?.moderators || 0) / total) * 100 : 0}%` }}
            />
            <span
              className="h-full min-w-0 rounded-full bg-blue-400"
              style={{ width: `${total ? ((overview?.admins || 0) / total) * 100 : 0}%` }}
            />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-x-[22px] gap-y-[15px] max-[700px]:gap-y-[13px]">
            {roles.map((item) => (
              <div key={item.label} className="flex items-center gap-[7px] text-[11px] text-admin-ink">
                <i className={`h-[7px] w-[7px] rounded-full ${item.dot}`} />
                <span>{tr(item.label)}</span>
                <strong className="ms-auto text-[11px] text-admin-navy">{item.value}</strong>
              </div>
            ))}
          </div>
        </article>
        <article className={`${panelClass} flex min-h-[240px] flex-col`}>
          <div className={headingClass}>
            <div>
              <h3 className={headingTitleClass}>{t('accessSafety')}</h3>
              <p className={headingSubClass}>{t('accountSnapshot')}</p>
            </div>
            <span className={iconClass}>⌑</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-b border-admin-mist py-3.5 text-[11px] text-admin-muted">
            <div className="flex items-center gap-2">
              <span className="h-[7px] w-[7px] rounded-full bg-admin-navy" />
              {t('activeAccounts')}
            </div>
            <strong className="text-[13px] text-admin-navy">{overview?.activeUsers ?? '—'}</strong>
          </div>
          <div className="flex items-center justify-between border-b border-admin-mist py-3.5 text-[11px] text-admin-muted">
            <div className="flex items-center gap-2">
              <span className="h-[7px] w-[7px] rounded-full bg-red-700" />
              {t('bannedAccounts')}
            </div>
            <strong className="text-[13px] text-admin-navy">{overview?.bannedUsers ?? '—'}</strong>
          </div>
        </article>
      </div>
    </div>
  )
}
