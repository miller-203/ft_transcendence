import { NotFoundPage, routes } from './config/routes'
import { homePathFor } from './config/authStorage'
import AdminProfilePage from './pages/admin/AdminProfilePage'

const profilePath = /^\/profile\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i

export function matchRoute(path, isAuthenticated, userRole, userId) {
  const profileId = profilePath.exec(path)?.[1].toLowerCase()
  if (!isAuthenticated && (profileId || path === '/dashboard' || path === '/admin')) {
    return { redirect: '/login' }
  }
  if (isAuthenticated && profileId && ['ADMIN', 'MODERATOR'].includes(userRole) && profileId !== userId.toLowerCase()) {
    return { component: AdminProfilePage, profileId }
  }
  if (isAuthenticated && userRole === 'ADMIN' && path !== '/admin') {
    return { redirect: '/admin' }
  }
  if (isAuthenticated && ['/', '/login', '/register'].includes(path)) {
    return { redirect: homePathFor(userRole) }
  }
  return { component: routes[path] || NotFoundPage }
}
