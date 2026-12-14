import { useCallback, useEffect, useState } from 'react'

export default function useBrowserRouter() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    const syncPathname = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', syncPathname)
    return () => window.removeEventListener('popstate', syncPathname)
  }, [])

  const navigate = useCallback((path, { replace = false, state = {} } = {}) => {
    window.history[replace ? 'replaceState' : 'pushState'](state, '', path)
    setPathname(path)
  }, [])

  return { pathname, navigate }
}
