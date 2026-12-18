export const AUTH_USER_KEY = 'learnhub_user'
const LEGACY_TOKEN_KEY = 'token'

export function readStoredUser() {
  try {
    return JSON.parse(window.sessionStorage.getItem(AUTH_USER_KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveAuthSession(user) {
  clearLegacyStorage()
  window.sessionStorage.setItem(AUTH_USER_KEY, typeof user === 'string' ? user : JSON.stringify(user))
  window.dispatchEvent(new Event('auth-session-changed'))
}

export function clearAuthSession() {
  clearLegacyStorage()
  window.sessionStorage.removeItem(AUTH_USER_KEY)
  clearDashboardApiKey()
}

export function homePathFor(role, type) {
  return role === 'ADMIN' && type !== 'STUDENT' ? '/admin' : '/dashboard'
}

export function clearLegacyStorage() {
  window.localStorage.removeItem(LEGACY_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
  window.sessionStorage.removeItem(LEGACY_TOKEN_KEY)
}



//=============================

const DASHBOARD_KEY = 'learnhub_dashboard_api_key'

export function saveDashboardApiKey(data) {
  const user = readStoredUser()

  if (user.type !== 'STUDENT') {
    return
  }

  sessionStorage.setItem(
    DASHBOARD_KEY,
    JSON.stringify({
      userId: user.id,
      id: data.id,
      apiKey: data.apiKey
    })
  )
}

export function getDashboardApiKey() {
  try {
    const user = readStoredUser()

    const stored = JSON.parse(
      sessionStorage.getItem(DASHBOARD_KEY) || 'null'
    )

    if (stored?.userId === user.id) {
      return stored.apiKey
    }

    return null
  }
  catch {
    return null
  }
}

export function clearDashboardApiKey(id) {
  if (!id) {
    sessionStorage.removeItem(DASHBOARD_KEY)
    return
  }

  try {
    const stored = JSON.parse(
      sessionStorage.getItem(DASHBOARD_KEY) || 'null'
    )

    if (stored?.id === id) {
      sessionStorage.removeItem(DASHBOARD_KEY)
    }
  }
  catch {
    sessionStorage.removeItem(DASHBOARD_KEY)
  }
}