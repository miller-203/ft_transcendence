import { API_URL } from '../config/env'

export { API_URL }

// Login and the Google callback use the same ban message with different punctuation.
export function isBanMessage(message) {
  return message === 'This account is not allowed to sign in' || message === 'This account is not allowed to sign in.'
}

export async function authRequest(path, payload) {
  const isFormData = payload instanceof FormData
  let response
  try {
    response = await fetch(`${API_URL}/api/auth/${path}`, {
      method: 'POST',
      credentials: 'include',
      ...(isFormData ? {} : { headers: { 'Content-Type': 'application/json' } }),
      body: isFormData ? payload : JSON.stringify(payload),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const body = await response.json().catch(() => ({}))
  const data = body && typeof body === 'object' ? body : {}
  if (!response.ok) {
    if (path === 'login' && response.status === 403 && isBanMessage(data.error)) {
      window.dispatchEvent(new Event('account-banned'))
      throw new Error(data.error)
    }
    const detail = data.details && Object.values(data.details).filter((value) => typeof value === 'string').join(' ')
    throw new Error(detail || data.error || data.message || 'Unable to complete your request.')
  }
  return data
}

export const googleAuthUrl = `${API_URL}/api/auth/google`

export function login(credentials) {
  return authRequest('login', credentials)
}

export function register(fields, avatar) {
  const payload = new FormData()
  Object.entries({ ...fields, avatar }).forEach(([key, value]) => {
    if (value !== null && value !== '') payload.append(key, value)
  })
  return authRequest('register', payload)
}

export async function verifySession() {
  const response = await fetch(`${API_URL}/api/auth/verify`, { credentials: 'include' })
  // GET /verify has no role check. Its only 403 is a banned account.
  if (response.status === 403) return 'banned'
  if (response.status === 401) return false
  if (!response.ok) throw new Error('Could not verify your session. Please try again.')
  return (await response.json()) === null ? null : true
}

export function logoutRequest() {
  return fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
}

export async function getFriends() {
  const response = await fetch(`${API_URL}/api/users/friends`, { credentials: 'include' })
  return response.ok ? response.json() : []
}
