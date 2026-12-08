import { API_URL } from '../config/env'

export { API_URL }

export async function authRequest(path, payload) {
  const isFormData = payload instanceof FormData
  const response = await fetch(`${API_URL}/api/auth/${path}`, {
    method: 'POST',
    ...(isFormData ? {} : { headers: { 'Content-Type': 'application/json' } }),
    body: isFormData ? payload : JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = data.details && Object.values(data.details).join(' ')
    throw new Error(detail || data.error || data.message || 'Unable to complete your request.')
  }
  return data
}
