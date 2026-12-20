import { useLanguage } from '../../../context/LanguageContext'
const tabs = [
  { label: 'Overview', icon: '◫' },
  { label: 'Users', icon: '♙' },
]

export default function AdminSidebar({ tab, changeTab }) {
  const { t, tr } = useLanguage()
  return (
    <aside className="sticky top-[72px] flex h-[calc(100svh-72px)] flex-col border-e border-admin-panel bg-admin-navy px-[18px] py-[30px] pb-[18px] max-[1100px]:px-[13px] max-[700px]:z-10 max-[700px]:h-auto max-[700px]:w-full max-[700px]:border-b max-[700px]:border-e-0 max-[700px]:px-[14px] max-[700px]:py-2.5">
      <div className="mb-3 px-3 text-[11px] font-bold tracking-[.14em] text-admin-sky max-[700px]:hidden">
        {t('workspaceUpper')}
      </div>
      <nav className="grid gap-[5px] max-[700px]:grid-cols-2 max-[700px]:gap-1" aria-label={t('adminSections')}>
        {tabs.map(({ label, icon }) => (
          <button
            key={label}
            onClick={() => changeTab(label)}
            aria-current={tab === label ? 'page' : undefined}
            className={`flex min-h-[45px] w-full cursor-pointer items-center gap-3 rounded-lg border-0 px-3 text-start text-[13px] font-semibold transition max-[700px]:min-h-[38px] max-[700px]:w-auto max-[700px]:shrink-0 max-[700px]:gap-[7px] max-[700px]:justify-center max-[700px]:px-0 max-[700px]:text-[11px] ${tab === label ? 'bg-admin-blue text-white hover:bg-blue-700' : 'bg-transparent text-admin-mist hover:bg-admin-panel'}`}
          >
            <span className="w-5 text-center text-[17px] max-[700px]:hidden">{icon}</span>
            {tr(label)}
          </button>
        ))}
      </nav>
    </aside>
  )
}
