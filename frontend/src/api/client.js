import { API_URL } from '../config/env'

export { API_URL }

function extractErrorMessage(data, fallback = 'Unable to complete your request.') {
  if (!data || typeof data !== 'object') return fallback
  const detail =
    data.details &&
    Object.values(data.details)
      .filter((value) => typeof value === 'string')
      .join(' ')
  return detail || data.error || data.message || fallback
}

export async function apiRequest(path, { method = 'GET', headers = {}, body } = {}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const isFormData = body instanceof FormData

  let response
  try {
    response = await fetch(`${API_URL}${normalizedPath}`, {
      method,
      credentials: 'include',
      headers: {
        ...(isFormData || body === undefined || method === 'GET' || method === 'HEAD'
          ? {}
          : { 'Content-Type': 'application/json' }),
        ...headers,
      },
      ...(body === undefined || method === 'GET' || method === 'HEAD'
        ? {}
        : { body: isFormData ? body : JSON.stringify(body) }),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }

  const parsedBody = await response.json().catch(() => ({}))
  const data = parsedBody && typeof parsedBody === 'object' ? parsedBody : {}

  if (!response.ok) {
    const error = new Error(extractErrorMessage(data))
    error.status = response.status
    error.data = data
    throw error
  }

  return data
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
    const detail = data.details && Object.values(data.details).filter((value) => typeof value === 'string').join(' ')
    throw new Error(detail || data.error || data.message || 'Unable to complete your request.')
  }
  return data
}

// import { API_URL } from '../config/env'

// export { API_URL }

// export async function authRequest(path, payload) {
//   const isFormData = payload instanceof FormData
//   let response
//   try {
//     response = await fetch(`${API_URL}/api/auth/${path}`, {
//       method: 'POST',
//       credentials: 'include',
//       ...(isFormData ? {} : { headers: { 'Content-Type': 'application/json' } }),
//       body: isFormData ? payload : JSON.stringify(payload),
//     })
//   } catch {
//     throw new Error('Could not reach the server. Check your connection and try again.')
//   }
//   const body = await response.json().catch(() => ({}))
//   const data = body && typeof body === 'object' ? body : {}
//   if (!response.ok) {
//     const detail = data.details && Object.values(data.details).filter((value) => typeof value === 'string').join(' ')
//     throw new Error(detail || data.error || data.message || 'Unable to complete your request.')
//   }
//   return data
// }
