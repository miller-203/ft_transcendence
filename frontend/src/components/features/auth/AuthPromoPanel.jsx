import { useLanguage } from '../../../context/LanguageContext'
export default function AuthPromoPanel({ eyebrow, title, description, decoration = 'top' }) {
  const { t } = useLanguage()
  const decorationClass = decoration === 'bottom' ? '-bottom-80 -start-36 h-[520px] w-[520px]' : '-end-44 -top-44 h-[440px] w-[440px]'

  return (
    <aside className="relative hidden h-full min-h-0 flex-col justify-center overflow-hidden bg-admin-navy p-[10%] text-white md:flex">
      <div className={`absolute rounded-full border border-admin-sky/25 ${decorationClass}`} />
      <div className="relative">
        <span className="mb-16 grid h-13 w-13 place-items-center rounded-2xl bg-admin-blue text-2xl font-extrabold">L</span>
        <p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-admin-sky">{eyebrow}</p>
        <h2 className="mb-4 max-w-sm text-5xl font-bold leading-tight tracking-tight">{title}</h2>
        <p className="max-w-sm text-sm leading-7 text-admin-tint">{description}</p>
      </div>
      <span className="absolute bottom-10 text-xs text-admin-sky">{t('learnTogetherFooter')}</span>
    </aside>
  )
}
