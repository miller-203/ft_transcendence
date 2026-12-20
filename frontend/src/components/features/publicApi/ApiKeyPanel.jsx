import { useLanguage } from '../../../context/LanguageContext'
export default function ApiKeyPanel({ isAuthenticated, identifier, setIdentifier, password, setPassword, onLogin, onLogout, keyName, setKeyName, onCreateKey, newKey, keys, onRevokeKey }) {
  const { t } = useLanguage()
  if (!isAuthenticated) {
    return (
      <form className="api-card" onSubmit={onLogin}>
        <p>{t('apiLoginPrompt')}</p>
        <div className="api-row">
          <input className="api-input" placeholder={t('emailOrUsername')} value={identifier} onChange={(event) => setIdentifier(event.target.value)} required />
          <input className="api-input" type="password" placeholder={t('password')} value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button className="api-btn" type="submit">{t('login')}</button>
        </div>
      </form>
    )
  }

  return (
    <section className="api-card">
      <div className="api-row">
        <strong>{t('yourApiKeys')}</strong>
        <button className="api-btn" type="button" onClick={onLogout}>{t('logout')}</button>
      </div>
      <form className="api-row" onSubmit={onCreateKey}>
        <input className="api-input" placeholder={t('apiKeyName')} value={keyName} onChange={(event) => setKeyName(event.target.value)} required />
        <button className="api-btn" type="submit">{t('createApiKey')}</button>
      </form>
      {newKey && <div className="api-secret"><strong>{t('copyKeyOnce')}</strong> <code>{newKey}</code></div>}
      {keys.map((key) => (
        <div key={key.id} className="api-row">
          <code>{key.prefix}...</code>
          <span>{key.name}</span>
          <button className="api-btn" type="button" onClick={() => onRevokeKey(key.id)}>{t('revoke')}</button>
        </div>
      ))}
    </section>
  )
}
