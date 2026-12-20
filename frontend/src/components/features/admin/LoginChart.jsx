import { useLanguage } from '../../../context/LanguageContext'
function hourLabel(start, offset, language) {
  return new Date(Date.parse(start) + offset * 3600000).toLocaleTimeString(language, {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  })
}

export default function LoginChart({ data }) {
  const { t, language } = useLanguage()
  const counts = data?.counts ?? []
  const step = Math.max(1, Math.ceil(Math.max(...counts) / 4))
  return <article className="flex min-h-[300px] min-w-0 flex-col rounded-xl border border-admin-line bg-admin-navy text-white p-5">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-xl font-semibold">{t('usersByLogin')}</h2>
      <span className="rounded-full bg-admin-navy px-3 py-1 text-[11px] text-admin-sky">{t('last24Hours')}</span>
    </div>
    <strong className="mt-2 text-3xl text-white">{data?.total ?? '—'}</strong>
    {data && <>
      <div dir="ltr" className="relative mb-3 ml-8 mt-6 flex flex-1 items-end gap-[1%]">
        {[0, 1, 2, 3, 4].map(tick => <div key={tick} className="absolute inset-x-0 border-t border-dashed border-admin-sky/20" style={{ bottom: tick * 25 + '%' }}>
          <span className="absolute right-full mr-2 -translate-y-1/2 text-[11px] text-admin-mist">{tick * step}</span>
        </div>)}
        {counts.map((count, i) => {
          const label = `${hourLabel(data.start, i, language)} – ${hourLabel(data.start, i + 1, language)} · ${count}`
          return <div key={i} role="img" tabIndex={0} aria-label={label} className="group relative flex h-full flex-1 items-end">
            <div className="w-full rounded-t bg-blue-400 group-hover:bg-white group-focus:bg-white" style={{ height: count / (4 * step) * 100 + '%' }} />
            <span className={`absolute top-0 z-10 hidden whitespace-nowrap rounded bg-admin-navy px-2 py-1 text-[11px] text-white group-hover:block group-focus:block ${i < 12 ? 'left-0' : 'right-0'}`}>{label}</span>
          </div>
        })}
        {!data.total && <p className="pointer-events-none absolute inset-0 grid place-items-center text-xs text-admin-mist">{t('noLogins')}</p>}
      </div>
      <div dir="ltr" className="ml-8 flex justify-between text-[11px] text-admin-mist">
        {[0, 6, 12, 18, 24].map(i => <span key={i}>{hourLabel(data.start, i, language)}</span>)}
      </div>
    </>}
  </article>
}
