import { useLanguage } from '../../../context/LanguageContext'
export default function Presence({ online }) {
  const { t } = useLanguage()
  return <span className="flex items-center gap-1 text-[11px] text-admin-ink">
    <span className={`size-1.5 rounded-full ${online ? 'bg-green-500' : 'bg-slate-400'}`} />
    {online ? t('online') : t('offline')}
  </span>
}
