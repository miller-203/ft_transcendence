import { NotFoundPage, routes } from './config/routes'

export function matchRoute(path, isAuthenticated, userRole) {
  if (isAuthenticated && ['/', '/login', '/register'].includes(path) && userRole !== 'ADMIN') {
    return { redirect: '/dashboard' }
  }
  if (userRole === 'ADMIN' && isAuthenticated && ['/', '/login', '/register'].includes(path)) return { redirect: '/admin' }
  if (path === '/dashboard' && !isAuthenticated) return { redirect: '/login' }
  if (path === '/admin' && !isAuthenticated) return { redirect: '/login' }
  return { component: routes[path] || NotFoundPage }
}
