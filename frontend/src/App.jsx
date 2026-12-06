import { useEffect, useState } from 'react'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export async function authRequest(path, payload) {
  const response = await fetch(`${API_URL}/api/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = data.details && Object.values(data.details).join(' ')
    throw new Error(detail || data.error || data.message || 'Unable to complete your request.')
  }
  return data
}

function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [oauthError, setOauthError] = useState('')

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (path !== '/auth/callback') return
    const values = new URLSearchParams(window.location.hash.slice(1))
    const tokenFromGoogle = values.get('token')
    const userFromGoogle = values.get('user')
    const errorFromGoogle = values.get('error')
    window.history.replaceState({}, '', '/auth/callback')
    if (tokenFromGoogle && userFromGoogle) {
      try {
        window.localStorage.setItem('learnhub_token', tokenFromGoogle)
        window.localStorage.setItem('learnhub_user', userFromGoogle)
        window.history.replaceState({}, '', '/dashboard')
        setPath('/dashboard')
      } catch {
        setOauthError('Could not save your sign-in. Please try again.')
      }
    } else {
      setOauthError(errorFromGoogle || 'Google sign-in could not be completed. Please try again.')
    }
  }, [path])

  function navigate(nextPath) {
    window.history.pushState({}, '', nextPath)
    setPath(nextPath)
  }

  const token = window.localStorage.getItem('learnhub_token')
  if (token) {
    if (path === '/login' || path === '/register' || path === '/') {
      window.history.replaceState({}, '', '/dashboard')
      return <Dashboard navigate={navigate} />
    }
  }

  if (path === '/register') return <RegisterPage navigate={navigate} />
  if (path === '/auth/callback') return <main className="grid min-h-screen place-items-center px-6 text-center"><div className="max-w-md">{oauthError ? <><h1 className="mb-3 text-2xl font-bold text-slate-900">Sign-in failed</h1><p className="mb-5 text-sm text-rose-700" role="alert">{oauthError}</p><a className="font-semibold text-violet-700 hover:underline" href="/login" onClick={(event) => { event.preventDefault(); navigate('/login') }}>Back to sign in</a></> : <p className="text-sm text-slate-600">Finishing Google sign-in…</p>}</div></main>
  if (path === '/dashboard' && token) {
    return <Dashboard navigate={navigate} />
  }
  if (path === '/login') return <LoginPage navigate={navigate} />
  return <main className="grid min-h-screen place-items-center text-slate-600"><div className="text-center"><h1 className="mb-3 text-3xl font-bold text-slate-900">Page not found</h1><a className="font-semibold text-violet-700 hover:underline" href="/login" onClick={(event) => { event.preventDefault(); navigate('/login') }}>Go to sign in</a></div></main>
}

function Dashboard({ navigate }) {
  let user = {}
  try { user = JSON.parse(window.localStorage.getItem('learnhub_user') || '{}') } catch { /* Ignore invalid local profile data. */ }
  return <main className="min-h-screen bg-slate-50 px-6 text-left sm:px-12 lg:px-24"><header className="flex h-20 items-center justify-between border-b border-slate-200"><a className="text-xl font-extrabold tracking-tight text-violet-950" href="/dashboard">LearnHub</a><button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-violet-800 hover:bg-violet-50" onClick={() => { window.localStorage.removeItem('learnhub_token'); window.localStorage.removeItem('learnhub_user'); navigate('/login') }}>Sign out</button></header><section className="mx-auto mt-20 max-w-3xl rounded-2xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-12"><p className="mb-3 text-xs font-extrabold tracking-[0.16em] text-violet-700">YOUR LEARNING SPACE</p><h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Welcome, {user.firstName || user.username || 'learner'}.</h1><p className="text-sm leading-6 text-slate-500">Your account is ready. Head to your dashboard to continue learning.</p></section></main>
}

export default App
