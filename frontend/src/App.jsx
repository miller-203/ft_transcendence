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
  const { user, verifying, error, retry } = useSessionVerification()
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
  }
  if (error)
    return (
      <main className="p-8 text-center">
        {error}{' '}
        <button className="underline" onClick={retry}>
          Try again
        </button>
      </main>
    )
  if (verifying)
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
  useEffect(() => {
    function expire({ detail }) {
      clearAuthSession()
      resetRequests()
      if (pathname === '/login') setVersion((value) => value + 1)
      navigate('/login', { replace: true })
      notify(detail.message)
    }
    window.addEventListener('login-error', expire)
    return () => window.removeEventListener('login-error', expire)
  }, [navigate, pathname])
  return (
    <>
      <Toast />
      <Session key={pathname + version} refresh={refresh} />
    </>
  )
}
