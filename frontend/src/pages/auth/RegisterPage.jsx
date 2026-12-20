import LanguageSwitcher from '../../components/ui/LanguageSwitcher'
import { useLanguage } from '../../context/LanguageContext'
import { useNavigate } from 'react-router-dom'
import AuthPromoPanel from '../../components/features/auth/AuthPromoPanel'
import BrandLink from '../../components/ui/BrandLink'
import RegisterForm from '../../components/features/auth/RegisterForm'

export default function RegisterPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  return (
    <main className="grid min-h-svh w-full place-items-center bg-admin-canvas text-admin-navy p-4 sm:p-6">
      <div className="grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-admin-navy/10 md:min-h-[min(820px,calc(100svh-3rem))] md:grid-cols-[1fr_.95fr]">
        <AuthPromoPanel
          eyebrow={t('growAtOwnPace')}
          title={t('registerPromoTitle')}
          description={t('registerPromoDescription')}
          decoration="bottom"
        />
        <section
          className="mx-auto flex min-w-0 w-full max-w-xl flex-col justify-center px-5 py-5 text-start sm:px-8 md:px-10"
          aria-labelledby="register-title"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <BrandLink blue />
            <LanguageSwitcher />
          </div>
          <p className="mb-1 text-[10px] font-extrabold tracking-[0.16em] text-admin-blue">{t('getStartedUpper')}</p>
          <h1
            id="register-title"
            className="text-2xl font-bold tracking-tight text-admin-navy sm:text-3xl mb-8 mt-2"
          >
            {t('createYourAccount')}
          </h1>
          <RegisterForm onSuccess={() => navigate('/dashboard')} />
        </section>
      </div>
    </main>
  )
}
