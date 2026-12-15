import { API_URL } from '../config/env'

export { API_URL }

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
  if (response.status === 401 || response.status === 403) return false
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
