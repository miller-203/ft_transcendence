import { expiredMessage, showLoginError } from '../utils/loginError'
import { RequestError } from '../utils/notifications'

let generation = 0
export function resetRequests() {
  generation++
}

export async function sessionRequest(url, options = {}) {
  const current = generation
  const response = await fetch(url, { credentials: 'include', ...options })
  if (current !== generation) throw new Error('Session changed')
  if (response.status === 401) {
    showLoginError(expiredMessage)
    throw new RequestError(expiredMessage)
  }
  return response
}
