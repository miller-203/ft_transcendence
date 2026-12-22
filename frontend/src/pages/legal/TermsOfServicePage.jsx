import { useLanguage } from '../../context/LanguageContext'
import { Link } from 'react-router-dom'

export default function TermsOfServicePage() {
  const { t, language } = useLanguage()

  return (
    <main className="min-h-screen bg-admin-canvas text-admin-navy">
      <header className="border-b border-admin-line bg-white">
        <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
          <h1 className="text-3xl font-bold">{t('termsOfService')}</h1>
          <p className="mt-4 leading-7 text-admin-muted">{t('termsSummary')}</p>
        </div>
      </header>

      <article className="mx-auto max-w-4xl divide-y divide-admin-line px-5 sm:px-8">
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('termsAgreement')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">
            {t('termsIntroBefore')} <Link className="font-semibold text-admin-blue underline" to="/privacy-policy">{t('privacyPolicy')}</Link> {t('termsIntroAfter')}
          </p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsAgreement2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('termsAccount')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('termsAccount1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsAccount2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('termsRoles')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('termsRoles1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsRoles2')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsRoles3')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('termsContent')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('termsContent1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsContent2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('termsConduct')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('termsConduct1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsConduct2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('publicApi')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('termsApi1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsApi2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('termsModeration')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('termsModeration1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsModeration2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('termsAvailability')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('termsAvailability1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsAvailability2')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('termsAvailability3')}</p>
        </section>
      </article>
    </main>
  )
}
