export const AUTH_TOKEN_KEY = 'token'
export const AUTH_USER_KEY = 'learnhub_user'

export function readStoredUser() {
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_USER_KEY) || '{}')
  } catch {
    return {}
  }
}

export function saveAuthSession(token, user) {
  window.localStorage.setItem(AUTH_TOKEN_KEY, token)
  window.localStorage.setItem(AUTH_USER_KEY, typeof user === 'string' ? user : JSON.stringify(user))
}

export function clearAuthSession() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
  window.localStorage.removeItem(AUTH_USER_KEY)
}
