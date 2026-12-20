import { useLanguage } from '../../../context/LanguageContext'
export default function ApiDocs({ docs }) {
  const { t, tr } = useLanguage()
  if (!docs) return <p>{t('loadingApiDocs')}</p>

  return (
    <section>
      <h2>{tr(docs.name)} (v{docs.version})</h2>
      <p>{t('headerLabel')} <code>{docs.authentication.header}</code> | {t('rateLimit')} {docs.rateLimit.maxRequests} / {docs.rateLimit.windowSeconds}s</p>
      {docs.endpoints.map((endpoint) => (
        <article key={`${endpoint.method}${endpoint.path}`} className="api-card" style={{ marginTop: '12px' }}>
          <strong>{endpoint.method}</strong> <code>{endpoint.path}</code>
          <p>{tr(endpoint.description)}</p>
          {endpoint.query && <p>{t('queryLabel')} <code>{JSON.stringify(endpoint.query)}</code></p>}
          {endpoint.body && <p>{t('bodyLabel')} <code>{JSON.stringify(endpoint.body)}</code></p>}
        </article>
      ))}
    </section>
  )
}
