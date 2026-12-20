import Badge from '../../ui/Badge'

import { useLanguage } from '../../../context/LanguageContext'
const badgeTones = {
  ACTIVE: 'success',
  BANNED: 'danger',
  ADMIN: 'info',
  MODERATOR: 'info',
  USER: 'neutral',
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
