import { useLanguage } from '../../context/LanguageContext'
import { useNavigate } from 'react-router-dom'
import AuthPageLayout from './components/AuthPageLayout'
import RegisterForm from './components/RegisterForm'

export default function RegisterPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  return (
    <AuthPageLayout
      titleId="register-title"
      minHeight="md:min-h-[min(820px,calc(100svh-3rem))]"
      contentWidth="max-w-xl px-5 py-5 sm:px-8 md:px-10"
          eyebrow={t('growAtOwnPace')}
          title={t('registerPromoTitle')}
          description={t('registerPromoDescription')}
          decoration="bottom"
    >
          <p className="mb-1 text-[10px] font-extrabold tracking-[0.16em] text-admin-blue">{t('getStartedUpper')}</p>
          <h1
            id="register-title"
            className="text-2xl font-bold tracking-tight text-admin-navy sm:text-3xl mb-8 mt-2"
          >
            {t('createYourAccount')}
          </h1>
          <RegisterForm onSuccess={() => navigate('/dashboard')} />
    </AuthPageLayout>
  )
}
