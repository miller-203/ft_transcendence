import { useEffect, useState } from 'react'
import { matchRoute } from './router'
import useAuth from './hooks/useAuth'
import useBrowserRouter from './hooks/useBrowserRouter'
import { API_URL } from './config/env'
import { clearAuthSession } from './config/authStorage'
import SiteHeader from './components/layout/header/SiteHeader'

export default function App() {
  const { pathname, navigate } = useBrowserRouter()
  const { isAuthenticated, user } = useAuth()
  const [verifiedUserId, setVerifiedUserId] = useState(null)
  const [rejectedUserId, setRejectedUserId] = useState(null)
  const [verificationError, setVerificationError] = useState('')
  const [verificationAttempt, setVerificationAttempt] = useState(0)

  useEffect(() => {
    const onSessionChanged = () => {
      setRejectedUserId(null)
      setVerifiedUserId(null)
      setVerificationError('')
      setVerificationAttempt((attempt) => attempt + 1)
    }
    window.addEventListener('auth-session-changed', onSessionChanged)
    return () => window.removeEventListener('auth-session-changed', onSessionChanged)
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return

    let active = true
    fetch(`${API_URL}/api/auth/verify`, { credentials: 'include' })
      .then((response) => {
        if (response.status === 401 || response.status === 403) {
          clearAuthSession()
          setRejectedUserId(user.id)
          setVerifiedUserId(null)
          return null
        }
        if (!response.ok) throw new Error('Could not verify your session. Please try again.')
        return response.json()
      })
      .then((result) => {
        if (!active || result === null) return
        setVerificationError('')
        setVerifiedUserId(user.id)
      })
      .catch((error) => {
        if (!active) return
        setVerificationError(error.message || 'Could not verify your session. Please try again.')
      })

    return () => { active = false }
  }, [isAuthenticated, user.id, verificationAttempt])

  const currentSession = isAuthenticated && rejectedUserId !== user.id && verifiedUserId === user.id
  const verifying = isAuthenticated && rejectedUserId !== user.id && !currentSession
  const route = matchRoute(pathname, currentSession, user.role, user.id)
  useEffect(() => {
    if (!verifying && route.redirect) navigate(route.redirect, { replace: true })
  }, [verifying, route.redirect, navigate])

  if (verifying && verificationError) {
    return (
      <main className="grid min-h-svh place-items-center p-6 text-center">
        <div className="max-w-md">
          <p className="mb-4 text-sm text-rose-700" role="alert">{verificationError}</p>
          <button className="rounded-lg bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800" onClick={() => setVerificationAttempt((attempt) => attempt + 1)}>Try again</button>
        </div>
      </main>
    )
  }
  if (verifying || route.redirect) return null
  const Page = route.component
  const showHeader = !['/login', '/register'].includes(pathname)
  return <>
    {showHeader && <SiteHeader user={user} isAuthenticated={currentSession} navigate={navigate} />}
    <Page key={route.profileId} navigate={navigate} profileId={route.profileId} />
  </>
}
