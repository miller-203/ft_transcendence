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
