import { RequestError } from '../utils/notifications'
import { sessionRequest } from './session'
import { API_URL } from '../config/env'

export async function adminRequest(path, options = {}) {
  let response
  try {
    response = await sessionRequest(`${API_URL}/api/admin${path}`, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    })
  } catch (error) {
    if (error instanceof RequestError) throw error
    throw new RequestError('Could not reach the server. Check your connection and try again.')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const messages = {
      400: 'Please check the information entered.',
      403: 'You do not have permission for this action.',
      404: 'The requested item was not found.',
      409: 'Username or email already exists.',
    }
    throw new RequestError(data.error || messages[response.status] || 'Unable to complete this action.', { cause: data })
  }
  return data
}
