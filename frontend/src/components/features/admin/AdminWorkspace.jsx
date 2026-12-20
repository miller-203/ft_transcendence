import { useLanguage } from '../../../context/LanguageContext'
export default function AdminWorkspace({ user, tab, page, children }) {
  const { t, tr } = useLanguage()
  return (
    <>
      <header className="flex h-[68px] items-center justify-between border-b border-admin-line bg-white px-[clamp(22px,4vw,58px)] max-[700px]:h-[55px] max-[700px]:px-[17px]">
        <div className="flex items-center gap-2.5 text-xs text-admin-muted">
          <span>{t('workspace')}</span>
          <span>/</span>
          <strong className="font-semibold text-admin-navy">{tr(tab)}</strong>
        </div>
        <div className="flex items-center gap-[11px] max-[700px]:gap-0">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-admin-line bg-admin-mist text-[13px] font-bold text-admin-navy">
            {(user.username || user.email || 'A').slice(0, 1).toUpperCase()}
          </div>
          <div className="grid min-w-0 gap-[3px] max-[700px]:hidden">
            <strong className="truncate text-xs text-admin-navy">{user.username || user.email}</strong>
            <span className="text-[11px] capitalize text-admin-muted">{t(user.role)}</span>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1500px] px-[clamp(22px,4vw,58px)] pb-[60px] pt-9 max-[700px]:px-4 max-[700px]:pb-10 max-[700px]:pt-[25px]">
        <header className="mb-[27px] flex items-end justify-between gap-4 max-[700px]:mb-5 max-[700px]:items-start max-[420px]:block">
          <div>
            <span className="text-[11px] font-bold tracking-[.14em] text-admin-accent">
              {t('administrationUpper')}
            </span>
            <h1 className="mb-[5px] mt-2 text-[clamp(27px,3vw,36px)] font-semibold tracking-tight max-[700px]:text-[27px]">
              {tab === 'Overview' ? t('dashboardOverview') : tr(tab)}
            </h1>
            <p className="m-0 text-[13px] text-admin-ink max-[700px]:max-w-[290px] max-[700px]:text-[11px] max-[700px]:leading-relaxed">
              {tab === 'Overview'
                ? t('adminOverviewDescription')
                : t('manageAccountsDescription')}
            </p>
          </div>
          {tab === 'Overview' ? (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-admin-line bg-white px-3 py-[9px] text-[11px] font-semibold text-admin-muted max-[700px]:px-2 max-[700px]:py-2 max-[700px]:text-[11px] max-[420px]:mt-[13px]">
              ◷ <span>{t('allTime')}</span>
            </div>
          ) : (
            <span className="flex items-center gap-2 rounded-lg border border-admin-line bg-white px-3 py-[9px] text-[11px] font-semibold text-admin-muted">
              {t('pageNumber', { page })}
            </span>
          )}
        </header>
        {children}
      </div>
    </>
  )
}
