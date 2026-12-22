import { useLanguage } from '../../../context/LanguageContext'
import { Link } from 'react-router-dom'

export default function AuthOptions() {
  const { t } = useLanguage()
  return (
    <p className="mt-4 text-center text-xs text-admin-muted">
      {t('newToLearnHub')}{' '}
      <Link className="font-bold text-admin-blue hover:underline" to="/register">
        {t('createAnAccount')}
      </Link>
    </p>
  )
}
