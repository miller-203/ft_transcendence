import { useLanguage } from '../../context/LanguageContext'
import { useNavigate } from 'react-router-dom'
import AuthPageLayout from './components/AuthPageLayout'
import { homePathFor } from '../../config/authStorage'
import LoginForm from './components/LoginForm'
import AuthOptions from './components/AuthOptions'

export default function LoginPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()

  // Send each signed-in user to their role's starting page.
  function handleLoginSuccess(user) {
    navigate(homePathFor(user.role), { replace: true })
  }

  return (
    <AuthPageLayout
      titleId="login-title"
      minHeightClassName="md:min-h-[min(760px,calc(100svh-3rem))]"
      contentClassName="max-w-lg px-6 py-7 sm:px-10 md:px-12 md:py-8"
      eyebrow={t('learnSomethingNew')}
      title={t('loginPromoTitle')}
      description={t('loginPromoDescription')}
    >
      <p className="mb-2 text-[11px] font-extrabold tracking-[0.16em] text-admin-blue">
        {t('welcomeBack')}
      </p>
      <h1 id="login-title" className="text-3xl font-bold tracking-tight text-admin-navy sm:text-4xl">
        {t('signInAccount')}
      </h1>
      <p className="mb-8 mt-2 text-sm text-admin-muted">{t('loginSubtitle')}</p>
      <LoginForm onSuccess={handleLoginSuccess} />
      <AuthOptions />
    </AuthPageLayout>
  )
}
