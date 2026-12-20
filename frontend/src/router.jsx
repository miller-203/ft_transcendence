import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import OAuthCallbackPage from './pages/auth/OAuthCallbackPage'
import ForbiddenPage from './pages/static/ForbiddenPage'
import PublicApiPage from './pages/publicApi/PublicApiPage'
import DashboardPage from './pages/dashboard/DashboardPage'
import TeacherDashboardPage from './pages/teacher/TeacherDashboardPage'
import HomePage from './pages/home/HomePage'
import NotFoundPage from './pages/static/NotFoundPage'
import ProfilePage from './pages/profile/ProfilePage'
import AdminPage from './pages/admin/AdminPage'
import PrivacyPolicyPage from './pages/static/PrivacyPolicyPage'
import TermsOfServicePage from './pages/static/TermsOfServicePage.jsx'

import { Navigate, Outlet, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { homePathFor } from './config/authStorage'
import SiteHeader from './components/layout/header/SiteHeader'
import Footer from './components/layout/Footer'

import CourseLearningPage from './pages/learning/CourseLearningPage'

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

export default function AppRoutes({ user, signOut, onApiLogin }) {
  const navigate = useNavigate()
  const isAuthenticated = Boolean(user)
  const home = isAuthenticated && <Navigate replace to={homePathFor(user.role)} />
  const adminHome = user?.role === 'ADMIN' && home
  return (
    <>
    <Routes>
      <Route path="/login" element={home || <LoginPage />} />
      <Route path="/register" element={home || <RegisterPage />} />
      <Route path="/auth/callback" element={<OAuthCallbackPage />} />
      <Route element={<ProtectedRoute user={user} />}>
        <Route path="/dashboard" element={adminHome || <DashboardPage user={user} signOut={signOut} />} />
        <Route
          path="/learn/:courseId"
          element={adminHome || <CourseLearningPage user={user} />}
        />
        <Route
          path="/teacher/dashboard"
          element={adminHome || (
            user?.type === 'TEACHER'
              ? <TeacherDashboardPage user={user} signOut={signOut} />
              : <ForbiddenPage showLanguageSelector />
          )}
        />
      </Route>
      <Route element={<Layout user={user} signOut={signOut} />}>
        <Route path="/" element={home || <HomePage />} />
        <Route
          path="/public-api"
          element={
            adminHome || (
              <PublicApiPage isAuthenticated={isAuthenticated} signOut={signOut} onLogin={onApiLogin} />
            )
          }
        />
        <Route path="/privacy-policy" element={adminHome || <PrivacyPolicyPage />} />
        <Route path="/terms-of-service" element={adminHome || <TermsOfServicePage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route element={<ProtectedRoute user={user} />}>
          <Route path="/profile" element={adminHome || <ProfilePage user={user} />} />
          <Route element={<ProtectedRoute user={user} staff />}>
            <Route path="/admin" element={<AdminPage user={user} />} />
            <Route path="/profile/:profileId" element={<StaffProfile user={user} />} />
          </Route>
        </Route>
        <Route path="*" element={adminHome || <NotFoundPage />} />
      </Route>
    </Routes>
    <Footer navigate={navigate} />
    </>
  )
}
