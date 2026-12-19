import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import OAuthCallbackPage from './pages/auth/OAuthCallbackPage'
import ForbiddenPage from './pages/static/ForbiddenPage'
import PublicApiPage from './pages/publicApi/PublicApiPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import HomePage from './pages/home/HomePage'
import NotFoundPage from './pages/static/NotFoundPage'
import ProfilePage from './pages/profile/ProfilePage'
import AdminPage from './pages/admin/AdminPage'
import PrivacyPolicyPage from './pages/static/PrivacyPolicyPage'
import TermsOfServicePage from './pages/static/TermsOfServicePage.jsx'

import { Navigate, Outlet, Route, Routes, useParams } from 'react-router-dom'
import { homePathFor } from './config/authStorage'
import SiteHeader from './components/layout/header/SiteHeader'

function ProtectedRoute({ user, staff = false }) {
  if (!user) return <Navigate replace to="/login" />
  if (staff && !['ADMIN', 'MODERATOR'].includes(user.role)) return <ForbiddenPage />
  return <Outlet />
}

function StaffProfile({ user }) {
  const profileId = useParams().profileId.toLowerCase()
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(profileId))
    return <NotFoundPage />
  if (profileId === user.id) return <Navigate replace to={homePathFor(user.role)} />
  return <ProfilePage user={user} profileId={profileId} />
}

function Layout({ user, signOut }) {
  return (
    <>
      <SiteHeader user={user} signOut={signOut} />
      <Outlet />
    </>
  )
}

export function matchRoute(path, isAuthenticated, userRole, userId, userType) {
  const profileId = profilePath.exec(path)?.[1].toLowerCase()
  if (!isAuthenticated && (profileId || path === '/dashboard' || path === '/admin' || path === '/profile')) {
    return { redirect: '/login' }
  }
  if (isAuthenticated && profileId && ['ADMIN', 'MODERATOR'].includes(userRole) && profileId !== userId.toLowerCase()) {
    return { component: AdminProfilePage, profileId }
  }
  if (isAuthenticated && userRole === 'ADMIN' && userType !== 'STUDENT' && path !== '/admin') {
    return { redirect: '/admin' }
  }
  if (isAuthenticated && ['/', '/login', '/register'].includes(path)) {
    return { redirect: homePathFor(userRole, userType) }
  }
  return { component: routes[path] || NotFoundPage }
}
