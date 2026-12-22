import { useLanguage } from '../../../context/LanguageContext'
import { buttonClass } from './tableStyles'
export default function Pagination({ page, setPage, busy, hasNext }) {
  const { t, language } = useLanguage()
  return (
    <div className="mt-[14px] flex items-center justify-end gap-2.5">
      <button
        disabled={page <= 1 || busy}
        onClick={() => setPage((value) => value - 1)}
        className={buttonClass}
      >
        {language === 'ar' ? '→' : '←'} {t('previous')}
      </button>
      <span className="text-[11px] text-admin-ink">{t('pageNumber', { page })}</span>
      <button
        disabled={!hasNext || busy}
        onClick={() => setPage((value) => value + 1)}
        className={buttonClass}
      >
        {t('next')} {language === 'ar' ? '←' : '→'}
      </button>
    </div>
  )
}
