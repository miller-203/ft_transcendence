export default function dateLabel(value, language) {
  return value ? new Date(value).toLocaleDateString(language, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}
