import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import OAuthCallbackPage from '../pages/auth/OAuthCallbackPage'
import ForbiddenPage from '../pages/static/ForbiddenPage'
import PublicApiPage from '../pages/publicApi/PublicApiPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import TeacherDashboardPage from '../pages/teacher/TeacherDashboardPage'
import HomePage from '../pages/home/HomePage'
import NotFoundPage from '../pages/static/NotFoundPage'

export const routes = {
  '/': HomePage,
  '/login': LoginPage,
  '/register': RegisterPage,
  '/auth/callback': OAuthCallbackPage,
  '/public-api': PublicApiPage,
  '/403': ForbiddenPage,
  '/dashboard': DashboardPage,
  '/teacher': TeacherDashboardPage,
}

export { NotFoundPage }