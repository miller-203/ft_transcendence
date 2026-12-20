import LanguageSwitcher from '../../components/ui/LanguageSwitcher'
import { useLanguage } from '../../context/LanguageContext'
import { useNavigate } from 'react-router-dom'
import AuthPromoPanel from '../../components/features/auth/AuthPromoPanel'
import BrandLink from '../../components/ui/BrandLink'
import { homePathFor } from '../../config/authStorage'
import LoginForm from '../../components/features/auth/LoginForm'
import AuthOptions from '../../components/features/auth/AuthOptions'

export default function LoginPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  return (
    <main className="grid min-h-svh w-full place-items-center bg-admin-canvas text-admin-navy p-4 sm:p-6">
      <div className="grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-admin-navy/10 md:min-h-[min(760px,calc(100svh-3rem))] md:grid-cols-[1fr_.95fr]">
        <AuthPromoPanel
          eyebrow={t('learnSomethingNew')}
          title={t('loginPromoTitle')}
          description={t('loginPromoDescription')}
        />
        <section
          className="mx-auto flex min-w-0 w-full max-w-lg flex-col justify-center px-6 py-7 text-start sm:px-10 md:px-12 md:py-8"
          aria-labelledby="login-title"
        >
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <BrandLink blue />
            <LanguageSwitcher />
          </div>
          <p className="mb-2 text-[11px] font-extrabold tracking-[0.16em] text-admin-blue">{t('welcomeBack')}</p>
          <h1 id="login-title" className="text-3xl font-bold tracking-tight text-admin-navy sm:text-4xl">
            {t('signInAccount')}
          </h1>
          <p className="mb-8 mt-2 text-sm text-admin-muted">{t('loginSubtitle')}</p>
          <LoginForm onSuccess={(user) => navigate(homePathFor(user.role), { replace: true })} />
          <AuthOptions />
        </section>
      </div>
    </main>
  )
}
