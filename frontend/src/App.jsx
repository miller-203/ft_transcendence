import { useEffect } from 'react'
import { matchRoute } from './router'
import useAuth from './hooks/useAuth'
import useBrowserRouter from './hooks/useBrowserRouter'
import useSessionVerification from './hooks/useSessionVerification'
import SiteHeader from './components/layout/header/SiteHeader'

export default function App() {
  const { pathname, navigate } = useBrowserRouter()
  const { isAuthenticated, user } = useAuth()
  const { currentSession, verifying, verificationError, retry } = useSessionVerification(
    isAuthenticated,
    user.id,
  )
  const route = matchRoute(pathname, currentSession, user.role, user.id)
  useEffect(() => {
    if (!verifying && route.redirect) navigate(route.redirect, { replace: true })
  }, [verifying, route.redirect, navigate])

  if (verifying && verificationError) {
    return (
      <main className="grid min-h-svh place-items-center p-6 text-center">
        <div className="max-w-md">
          <p className="mb-4 text-sm text-rose-700" role="alert">
            {verificationError}
          </p>
          <button
            className="rounded-lg bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800"
            onClick={retry}
          >
            Try again
          </button>
        </div>
      </main>
    )
  }
  if (verifying || route.redirect) return null
  const Page = route.component
  const showHeader = !['/login', '/register'].includes(pathname)
  return (
    <>
      {showHeader && <SiteHeader user={user} isAuthenticated={currentSession} navigate={navigate} />}
      <Page key={route.profileId} navigate={navigate} profileId={route.profileId} />
    </>
  )
}
