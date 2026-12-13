import { NotFoundPage, routes } from './config/routes'
import { readStoredUser } from './config/authStorage'

export function matchRoute(path, isAuthenticated) {
  if (isAuthenticated && ['/', '/login', '/register'].includes(path)) {
    return { redirect: '/dashboard' }
  }
  if (['/dashboard', '/teacher'].includes(path) && !isAuthenticated) {
    return { redirect: '/login' }
  }
  if (path === '/teacher') {
    const user = readStoredUser()
    if (user?.type && user.type !== 'TEACHER') {
      return { redirect: '/403' }
    }
  }
  return { component: routes[path] || NotFoundPage }
}