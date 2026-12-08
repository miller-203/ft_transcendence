export const AUTH_TOKEN_KEY = 'token'
export const AUTH_USER_KEY = 'learnhub_user'

export function readStoredUser() {
  try {
    return JSON.parse(window.sessionStorage.getItem(AUTH_USER_KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveAuthSession(token, user) {
  if (typeof token !== 'string' || token.split('.').length !== 3 || token.split('.').some((part) => !part)) {
    throw new Error('Invalid authentication token')
  }
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
  window.sessionStorage.setItem(AUTH_TOKEN_KEY, token)
  window.sessionStorage.setItem(AUTH_USER_KEY, typeof user === 'string' ? user : JSON.stringify(user))
}

export function clearAuthSession() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
  window.sessionStorage.removeItem(AUTH_TOKEN_KEY)
  window.sessionStorage.removeItem(AUTH_USER_KEY)
}
