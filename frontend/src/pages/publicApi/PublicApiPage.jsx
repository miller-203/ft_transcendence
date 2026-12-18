import { showLoginError } from '../../utils/loginError'
import { useEffect, useState } from 'react'
import './PublicApiPage.css'
import { getDocs, getKeys, createKey, revokeKey } from '../../api/publicApi'
import ApiKeyPanel from '../../components/features/publicApi/ApiKeyPanel'
import ApiDocs from '../../components/features/publicApi/ApiDocs'
import { clearAuthSession, saveDashboardApiKey, clearDashboardApiKey } from '../../config/authStorage'
import useAuth from '../../hooks/useAuth'
import { login, logoutRequest } from '../../api/client'
import { firstSchemaError, loginSchema } from '../../utils/schemas/auth'

function PublicApiPage() {
  const { user, signIn } = useAuth()
  const [docs, setDocs] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(user.id))
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [keys, setKeys] = useState([])
  const [keyName, setKeyName] = useState('')
  const [newKey, setNewKey] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    getDocs()
      .then(setDocs)
      .catch((err) => setError(err.message))
  }, [])
  useEffect(() => {
    if (!isAuthenticated) return
    getKeys()
      .then(({ unauthorized, keys }) => {
        if (unauthorized) {
          clearAuthSession()
          setKeys([])
          setIsAuthenticated(false)
        } else if (keys) setKeys(keys)
      })
      .catch((err) => setError(err.message))
  }, [isAuthenticated])
  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    const parsed = loginSchema.safeParse({ identifier, password })
    if (!parsed.success) {
      showLoginError(firstSchemaError(parsed.error))
      return
    }
    try {
      const data = await login(parsed.data)
      signIn(data.user || {})
      setIsAuthenticated(true)
      setPassword('')
    } catch (err) {
      showLoginError(err.message)
    }
  }

  async function handleCreateKey(e) {
    e.preventDefault()
    setError('')
    setNewKey('')
    try {
      const data = await createKey(keyName)
      if (keyName.trim().toLowerCase() === 'dashboard') {
        saveDashboardApiKey(data)
      }
      setNewKey(data.apiKey)
      setKeyName('')
      setKeys((prev) => [data, ...prev])
    } catch (err) {
      setError(err.message)
    }
  }
  async function handleRevokeKey(id) {
    setError('')
    try {
      await revokeKey(id)
      clearDashboardApiKey(id)
      setKeys((prev) => prev.filter((key) => key.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }
  function handleLogout() {
    logoutRequest()
    clearAuthSession()
    setIsAuthenticated(false)
    setKeys([])
    setNewKey('')
  }

  return (
    <div className="public-api-page">
      <h1>API Keys</h1>
      {error && (
        <p className="api-error" role="alert">
          {error}
        </p>
      )}
      <ApiKeyPanel
        isAuthenticated={isAuthenticated}
        identifier={identifier}
        setIdentifier={setIdentifier}
        password={password}
        setPassword={setPassword}
        onLogin={handleLogin}
        onLogout={handleLogout}
        keyName={keyName}
        setKeyName={setKeyName}
        onCreateKey={handleCreateKey}
        newKey={newKey}
        keys={keys}
        onRevokeKey={handleRevokeKey}
      />
      <ApiDocs docs={docs} />
    </div>
  )
}

export default PublicApiPage
