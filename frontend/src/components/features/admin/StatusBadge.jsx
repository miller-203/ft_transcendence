import { useLanguage } from '../../../context/LanguageContext'
const badgeTones = {
  ACTIVE: 'bg-admin-mist text-admin-navy',
  BANNED: 'bg-red-100 text-red-800',
  ADMIN: 'bg-admin-tint text-admin-navy',
  MODERATOR: 'bg-admin-tint text-admin-accent',
  USER: 'bg-admin-mist text-admin-ink',
}

export default function StatusBadge({ children }) {
  const { t } = useLanguage()
  const value = String(children || '—')
  const tone = badgeTones[value] ?? 'bg-admin-mist text-admin-accent'
  return (
    <span
      className={`inline-flex w-max items-center rounded-full px-2 py-[5px] text-[11px] font-bold ${tone}`}
    >
      {t(value)}
    </span>
  )
}
