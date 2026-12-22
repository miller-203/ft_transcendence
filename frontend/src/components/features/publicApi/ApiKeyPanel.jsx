import { useLanguage } from '../../../context/LanguageContext'
import { Badge, Button, Card, TextField } from '../../ui'
export default function ApiKeyPanel({ isAuthenticated, identifier, setIdentifier, password, setPassword, onLogin, onLogout, keyName, setKeyName, onCreateKey, newKey, keys, onRevokeKey }) {
  const { t } = useLanguage()
  if (!isAuthenticated) {
    return (
      <Card as="form" padding="compact" className="api-card" onSubmit={onLogin}>
        <p>{t('apiLoginPrompt')}</p>
        <div className="api-row">
          <TextField wrapperClassName="api-field" label={t('emailOrUsername')} className="api-input" placeholder={t('emailOrUsername')} value={identifier} onChange={(event) => setIdentifier(event.target.value)} required />
          <TextField wrapperClassName="api-field" label={t('password')} className="api-input" type="password" placeholder={t('password')} value={password} onChange={(event) => setPassword(event.target.value)} required />
          <Button className="api-btn" type="submit">{t('login')}</Button>
        </div>
      </Card>
    )
  }

  return (
    <Card padding="compact" className="api-card">
      <div className="api-row">
        <strong>{t('yourApiKeys')}</strong>
        <Button variant="secondary" className="api-btn" type="button" onClick={onLogout}>{t('logout')}</Button>
      </div>
      <form className="api-row" onSubmit={onCreateKey}>
        <TextField wrapperClassName="api-field" label={t('apiKeyName')} className="api-input" placeholder={t('apiKeyName')} value={keyName} onChange={(event) => setKeyName(event.target.value)} required />
        <Button className="api-btn" type="submit">{t('createApiKey')}</Button>
      </form>
      {newKey && <div className="api-secret"><strong>{t('copyKeyOnce')}</strong> <code>{newKey}</code></div>}
      {keys.map((key) => (
        <div key={key.id} className="api-row">
          <code>{key.prefix}...</code>
          <Badge tone="info">{key.name}</Badge>
          <Button variant="danger" className="api-btn" type="button" onClick={() => onRevokeKey(key.id)}>{t('revoke')}</Button>
        </div>
      ))}
    </Card>
  )
}
