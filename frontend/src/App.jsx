import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { clearAuthSession } from './config/authStorage'
import { logoutRequest } from './api/client'
import { resetRequests } from './api/session'
import { notify, reportError } from './utils/notifications'
import useSessionVerification from './hooks/useSessionVerification'
import Toast from './components/ui/Toast'
import AppRoutes from './router'

function Session({ refresh }) {
  const { user, verifying } = useSessionVerification()
  const navigate = useNavigate()
  async function signOut(redirect = true) {
    try {
      await logoutRequest()
      clearAuthSession()
      refresh()
      if (redirect) navigate('/login', { replace: true })
      notify('Signed out.', false)
    } catch (err) {
      reportError(err, 'Could not sign out. Please try again.')
    }
    window.addEventListener('login-error', handleLoginError)
    return () => window.removeEventListener('login-error', handleLoginError)
  }, [navigate])

  const { isAuthenticated, user } = useAuth()
  const { currentSession, verifying, verificationError, retry } = useSessionVerification(
    isAuthenticated,
    user.id,
  )
  const route = matchRoute(pathname, currentSession, user.role, user.id, user.type)
  useEffect(() => {
    if (!verifying && route.redirect) navigate(route.redirect, { replace: true })
  }, [verifying, route.redirect, navigate])

  if (verifying && verificationError) {
    return (
      <p role="status" className="p-8 text-center">
        Checking session…
      </p>
    )
  return <AppRoutes user={user} signOut={signOut} onApiLogin={refresh} />
}

export default function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [version, setVersion] = useState(0)
  function refresh() {
    resetRequests()
    setVersion((value) => value + 1)
  }
  if (verifying || route.redirect) return null
  const Page = route.component
  const showHeader = !['/login', '/register', '/dashboard'].includes(pathname)
  return (
    <>
      <Toast />
      <Session key={pathname + version} refresh={refresh} />
    </>
  )
}
