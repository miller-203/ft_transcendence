import { sessionRequest } from './session'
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
    if (path === 'login' && response.status === 429)
      throw new Error('Too many login attempts. Please wait a minute and try again.')
    if (response.status >= 500 && path === 'login')
      throw new Error('Sign-in is temporarily unavailable. Please try again later.')
    if (path === 'login' && response.status === 401) throw new Error('Invalid username/email or password')
    const detail =
      data.details &&
      Object.values(data.details)
        .filter((value) => typeof value === 'string')
        .join(' ')
    const message = detail || data.error || data.message
    throw new Error(typeof message === 'string' ? message : 'Unable to complete your request.')
  }
  return data
}

export const googleAuthUrl = `${API_URL}/api/auth/google`

export async function login(credentials) {
  const result = await authRequest('login', credentials)
  if (typeof result.user?.id !== 'string' || !result.user.id)
    throw new Error('Invalid sign-in response. Please try again.')
  return result
}

export function register(fields, avatar) {
  // Registration only sends text fields and an avatar preset path, so JSON is
  // appropriate here. The auth route validates req.body and has no multipart
  // parser; sending FormData left every field undefined.
  return authRequest('register', { ...fields, avatar })
}

export async function verifySession() {
  const response = await fetch(`${API_URL}/api/auth/verify`, { credentials: 'include' })
  // GET /verify has no role check. Its only 403 is a banned account.
  if (response.status === 403) {
    const data = await response.json().catch(() => null)
    return data?.error === 'Forbidden' ? 'banned' : false
  }
  if (response.status === 401) return false
  if (!response.ok) throw new Error('Could not verify your session. Please try again.')
  if ((await response.json())?.valid !== true)
    throw new Error('Could not verify your session. Please try again.')
  return true
}

export function logoutRequest() {
  return fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
}

export async function getFriends() {
  const response = await sessionRequest(`${API_URL}/api/users/friends`)
  if (!response.ok) throw new Error('Unable to load friends.')
  return response.json()
}
