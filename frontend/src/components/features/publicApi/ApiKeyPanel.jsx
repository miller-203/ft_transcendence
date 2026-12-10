export default function ApiKeyPanel({ isAuthenticated, identifier, setIdentifier, password, setPassword, onLogin, onLogout, keyName, setKeyName, onCreateKey, newKey, keys, onRevokeKey }) {
  if (!isAuthenticated) {
    return (
      <form className="api-card" onSubmit={onLogin}>
        <p>Log in to create and manage your API keys:</p>
        <div className="api-row">
          <input className="api-input" placeholder="Email or username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required />
          <input className="api-input" type="password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          <button className="api-btn" type="submit">Login</button>
        </div>
      </form>
    )
  }

  return (
    <section className="api-card">
      <div className="api-row">
        <strong>Your API Keys</strong>
        <button className="api-btn" type="button" onClick={onLogout}>Logout</button>
      </div>
      <form className="api-row" onSubmit={onCreateKey}>
        <input className="api-input" placeholder="Key name (e.g. My Script)" value={keyName} onChange={(event) => setKeyName(event.target.value)} required />
        <button className="api-btn" type="submit">Create API Key</button>
      </form>
      {newKey && <div className="api-secret"><strong>Copy this key now (shown once):</strong> <code>{newKey}</code></div>}
      {keys.map((key) => (
        <div key={key.id} className="api-row">
          <code>{key.prefix}...</code>
          <span>{key.name}</span>
          <button className="api-btn" type="button" onClick={() => onRevokeKey(key.id)}>Revoke</button>
        </div>
      ))}
    </section>
  )
}
