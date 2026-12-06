import { createBrowserRouter } from 'react-router-dom'

import AppLayout from '@/components/layout/AppLayout'
import GuestRoute from '@/components/layout/GuestRoute'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import DashboardRedirect from '@/components/layout/DashboardRedirect'

import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import OAuthCallbackPage from '@/pages/auth/OAuthCallbackPage'
import ForbiddenPage from '@/pages/static/ForbiddenPage'
import NotFoundPage from '@/pages/static/NotFoundPage'
import PublicApiPage from '@/pages/PublicApiPage'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <h1 className="text-3xl font-bold">LearnHub</h1> },
      { path: '/public-api', element: <PublicApiPage /> },
      { path: '/auth/callback', element: <OAuthCallbackPage /> },
      { path: '/403', element: <ForbiddenPage /> },

      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          { path: '/dashboard', element: <DashboardRedirect /> },
        ],
      },

      {
        element: <ProtectedRoute roles={['STUDENT']} />,
        children: [{ path: '/student', element: <h1>Student</h1> }],
      },
      {
        element: <ProtectedRoute roles={['TEACHER']} />,
        children: [{ path: '/teacher', element: <h1>Teacher</h1> }],
      },
      {
        element: <ProtectedRoute roles={['ADMIN']} />,
        children: [{ path: '/admin/users', element: <h1>Admin</h1> }],
      },

      { path: '*', element: <NotFoundPage /> },
    ],
  },
])