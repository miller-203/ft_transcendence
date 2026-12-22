import { useLanguage } from '../../context/LanguageContext'

export default function PrivacyPolicyPage() {
  const { t, language } = useLanguage()


  return (
    <main className="min-h-screen bg-admin-canvas text-admin-navy">
      <header className="border-b border-admin-line bg-white">
        <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
          <h1 className="text-3xl font-bold">{t('privacyPolicy')}</h1>
          <p className="mt-4 leading-7 text-admin-muted">{t('privacySummary')}</p>
        </div>
      </header>

      <article className="mx-auto max-w-4xl divide-y divide-admin-line px-5 sm:px-8">
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('privacyAccount')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('privacyAccount1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyAccount2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('privacyVisibility')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('privacyVisibility1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyVisibility2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('privacyActivity')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('privacyActivity1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyActivity2')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyActivity3')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('privacySessions')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('privacySessions1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacySessions2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('privacyKeys')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('privacyKeys1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyKeys2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('privacyRetention')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('privacyRetention1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyRetention2')}</p>
        </section>
        <section className="py-8">
          <h2 className="text-2xl font-semibold">{t('privacyChoices')}</h2>
          <p className="mt-4 leading-7 text-admin-ink">{t('privacyChoices1')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyChoices2')}</p>
          <p className="mt-3 leading-7 text-admin-ink">{t('privacyChoices3')}</p>
        </section>
      </article>
    </main>
  )
}
