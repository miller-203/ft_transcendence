import Badge from '../../ui/Badge'

const badgeTones = {
  ACTIVE: 'success',
  BANNED: 'danger',
  ADMIN: 'info',
  MODERATOR: 'info',
  USER: 'neutral',
}

export default function StatusBadge({ children }) {
  const value = String(children || '—')
  return <Badge tone={badgeTones[value] ?? 'neutral'}>{value}</Badge>
}
