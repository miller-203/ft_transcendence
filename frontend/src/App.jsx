import { useEffect, useState } from 'react'
import { matchRoute } from './router'
import useAuth from './hooks/useAuth'
import useBrowserRouter from './hooks/useBrowserRouter'
import { API_URL } from './config/env'
import { clearAuthSession } from './config/authStorage'

export default function App() {
  const { pathname, navigate } = useBrowserRouter()
  const { token } = useAuth()
  const [verifiedToken, setVerifiedToken] = useState(null)

  useEffect(() => {
    if (!token) {
      setVerifiedToken(null)
      return
    }

    let active = true
    fetch(`${API_URL}/api/auth/verify`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => {
        if (!response.ok) throw new Error('Invalid session')
        return response.json()
      })
      .then(() => { if (active) setVerifiedToken(token) })
      .catch(() => {
        if (!active) return
        clearAuthSession()
        setVerifiedToken('INVALID')
      })

    return () => { active = false }
  }, [token])

  const activeToken = verifiedToken === token ? token : null
  const route = matchRoute(pathname, activeToken)
  useEffect(() => {
    if (route.redirect) navigate(route.redirect, { replace: true })
  }, [route.redirect, navigate])

  if ((token && !activeToken) || route.redirect) return null
  const Page = route.component
  return <Page navigate={navigate} />
}
