import { sessionRequest } from './session'
import { API_URL } from '../config/env'

export async function adminRequest(path, options = {}) {
  let response
  try {
    response = await sessionRequest(`${API_URL}/api/admin${path}`, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(Object.values(data.details || {})[0] || data.error || data.message || 'Unable to complete this action.')
  return data
}
