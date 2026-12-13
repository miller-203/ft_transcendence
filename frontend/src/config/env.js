// const fallbackApiUrl = 'http://localhost:8000'

// export const API_URL = (import.meta.env.VITE_API_URL || fallbackApiUrl).replace(/\/$/, '')

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')
export const PUBLIC_API_KEY = (import.meta.env.VITE_PUBLIC_API_KEY || '').trim()