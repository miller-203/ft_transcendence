import { API_URL } from '../config/env'

export async function getDocs() {
  const response = await fetch(`${API_URL}/api/public/docs`)
  if (!response.ok) throw new Error('Failed to load API docs')
  return response.json()
}

export async function getKeys() {
  const response = await fetch(`${API_URL}/api/keys`, { credentials: 'include' })
  if (response.status === 401) return { unauthorized: true }
  const data = await response.json()
  return response.ok ? { keys: data.keys || [] } : {}
}

export async function createKey(name) {
  const response = await fetch(`${API_URL}/api/keys`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'Failed to create API key')
  return data
}

export async function revokeKey(id) {
  const response = await fetch(`${API_URL}/api/keys/${id}`, { method: 'DELETE', credentials: 'include' })
  if (!response.ok) throw new Error('Failed to revoke API key')
}
