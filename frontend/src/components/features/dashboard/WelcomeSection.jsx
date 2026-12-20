import { useLanguage } from '../../../context/LanguageContext'
function WelcomeSection({ user }) {
  const { t } = useLanguage()
  const displayName = user?.firstName || user?.username || t('student')

  return (
    <section className="welcome-section">
      <h1>{t('hello')}, {displayName}</h1>
      <p>{t('welcomeMessage')}</p>
    </section>
  )
}

export default WelcomeSection