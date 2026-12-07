import { useEffect } from 'react'
import { matchRoute } from './router'
import useAuth from './hooks/useAuth'
import useBrowserRouter from './hooks/useBrowserRouter'

export default function App() {
  const { pathname, navigate } = useBrowserRouter()
  const { token } = useAuth()
  const route = matchRoute(pathname, token)
  useEffect(() => {
    if (route.redirect) navigate(route.redirect, { replace: true })
  }, [route.redirect, navigate])

  if (route.redirect) return null
  const Page = route.component
  return <Page navigate={navigate} />
}
