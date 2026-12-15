import { readStoredUser } from '../config/authStorage'
import { expiredMessage, showLoginError } from '../utils/loginError'

// Only use for authenticated requests. A 401 on /login means invalid credentials.
export async function sessionRequest(url, options = {}) {
  const userId = readStoredUser()?.id
  const response = await fetch(url, { credentials: 'include', ...options })
  if (response.status === 401 && userId && readStoredUser()?.id === userId) {
    showLoginError(expiredMessage)
    throw new Error(expiredMessage)
  }
  return response
}
