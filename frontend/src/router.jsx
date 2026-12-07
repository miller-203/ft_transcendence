import { NotFoundPage, routes } from './config/routes'

export function matchRoute(path, token) {
  if (token && ['/', '/login', '/register'].includes(path)) {
    return { redirect: '/dashboard' }
  }
  if (path === '/dashboard' && !token) return { redirect: '/login' }
  return { component: routes[path] || NotFoundPage }
}
