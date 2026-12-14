import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import OAuthCallbackPage from '../pages/auth/OAuthCallbackPage'
import ForbiddenPage from '../pages/static/ForbiddenPage'
import PublicApiPage from '../pages/publicApi/PublicApiPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import HomePage from '../pages/home/HomePage'
import NotFoundPage from '../pages/static/NotFoundPage'
import ProfilePage from '../pages/profile/ProfilePage'

export const routes = {
  '/': HomePage,
  '/login': LoginPage,
  '/register': RegisterPage,
  '/auth/callback': OAuthCallbackPage,
  '/public-api': PublicApiPage,
  '/403': ForbiddenPage,
  '/dashboard': DashboardPage,
  '/profile': ProfilePage,
}

export { NotFoundPage }
