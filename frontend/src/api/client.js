import { API_URL } from '../config/env'
import { RequestError } from '../utils/notifications'
import { bannedMessage, expiredMessage } from '../utils/loginError'

export const googleAuthUrl = `${API_URL}/api/auth/google`

async function authRequest(path, payload) {
  let response
  try {
    response = await fetch(`${API_URL}/api/auth/${path}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch (cause) {
    throw new RequestError('Could not reach the server. Check your connection and try again.', { cause })
  }
  if (response.status === 429)
    throw new RequestError('Too many attempts. Please wait a minute and try again.')
  if (response.status === 401)
    throw new RequestError('Login failed. Please check your email or username and password.')
  if (response.status === 409) throw new RequestError('Username or email already exists.')
  if (response.status === 400) throw new RequestError('Please check the information you entered.')
  const result = await response.json()
  if (response.status === 403 && result?.error === bannedMessage) throw new RequestError(bannedMessage)
  if (!response.ok || typeof result?.user?.id !== 'string' || !result.user.id) {
    throw new Error(`Unexpected ${path} response (${response.status})`)
  }
  return result
}

export const login = (credentials) => authRequest('login', credentials)
export const register = (fields, avatar) => authRequest('register', { ...fields, avatar })

export async function verifySession(signal) {
  const response = await fetch(`${API_URL}/api/auth/verify`, {
    credentials: 'include',
    cache: 'no-store',
    signal,
  })
  if (response.status === 401) throw new RequestError(expiredMessage)
  if (response.status === 403) throw new RequestError(bannedMessage)
  if (!response.ok) throw new Error('Session verification failed')
  const { valid, user } = await response.json()
  if (valid !== true || !user?.id || !['USER', 'MODERATOR', 'ADMIN'].includes(user.role)) throw new Error('Invalid session')
  return user
}

export async function logoutRequest() {
  const response = await fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' })
  if (!response.ok && response.status !== 401) throw new Error('Logout failed')
}

export async function getFriends() {
  const response = await sessionRequest(`${API_URL}/api/users/friends`)
  if (!response.ok) throw new Error('Unable to load friends.')
  return response.json()
}
