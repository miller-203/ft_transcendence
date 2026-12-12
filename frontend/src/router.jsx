import { NotFoundPage, routes } from './config/routes'

export function matchRoute(path, isAuthenticated) {
  if (isAuthenticated && ['/', '/login', '/register'].includes(path)) {
    return { redirect: '/dashboard' }
  }
  if (path === '/dashboard' && !isAuthenticated) return { redirect: '/login' }
  if (path === '/admin' && !isAuthenticated) return { redirect: '/login' }
  return { component: routes[path] || NotFoundPage }
}
