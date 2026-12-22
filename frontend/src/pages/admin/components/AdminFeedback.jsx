import { useLanguage } from '../../../context/LanguageContext'
export default function AdminFeedback({ error, busy, tab, load }) {
  const { t, tr, tError } = useLanguage()
  return (
    <>
      {error && (
        <div
          role="alert"
          className="mb-4 flex justify-between gap-3 rounded-lg border border-red-200 bg-red-100 px-[15px] py-3 text-[13px] text-red-800"
        >
          <span>{tError(error, 'genericError')}</span>
          <button className="cursor-pointer border-0 bg-transparent font-bold" onClick={() => load()}>
            {t('retry')}
          </button>
        </div>
      )}
      {busy && (
        <div className="mb-3 flex items-center gap-2 text-xs text-admin-ink">
          <span className="h-[13px] w-[13px] animate-spin rounded-full border-2 border-admin-line border-t-admin-blue" />{' '}
          {t('loadingTab', { tab: tr(tab) })}
        </div>
      )}
    </>
  )
}
