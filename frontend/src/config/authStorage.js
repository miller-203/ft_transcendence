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
}

export function homePathFor(role) {
  return role === 'ADMIN' ? '/admin' : '/dashboard'
}

export function clearLegacyStorage() {
  window.localStorage.removeItem(LEGACY_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
  window.sessionStorage.removeItem(LEGACY_TOKEN_KEY)
}
