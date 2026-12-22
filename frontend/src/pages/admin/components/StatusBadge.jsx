import Badge from '../../../components/ui/Badge'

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
  const tone = badgeTones[value] ?? 'neutral'
  return (
    <Badge tone={tone}>
      {t(value)}
    </Badge>
  )
}
