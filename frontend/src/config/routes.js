import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import OAuthCallbackPage from '../pages/auth/OAuthCallbackPage'
import ForbiddenPage from '../pages/static/ForbiddenPage'
import PublicApiPage from '../pages/publicApi/PublicApiPage'
import DashboardPage from '../pages/dashboard/DashboardPage'
import HomePage from '../pages/home/HomePage'
import NotFoundPage from '../pages/static/NotFoundPage'
import ProfilePage from '../pages/profile/ProfilePage'
import AdminPage from '../pages/admin/AdminPage'
import PrivacyPolicyPage from '../pages/static/PrivacyPolicyPage'
import TermsOfServicePage from '../pages/static/TermsOfServicePage.jsx'

export const routes = {
  '/': HomePage,
  '/login': LoginPage,
  '/register': RegisterPage,
  '/auth/callback': OAuthCallbackPage,
  '/public-api': PublicApiPage,
  '/403': ForbiddenPage,
  '/dashboard': DashboardPage,
  '/profile': ProfilePage,
  '/admin': AdminPage,
  '/privacy-policy': PrivacyPolicyPage,
  '/terms-of-service': TermsOfServicePage,
}

export { NotFoundPage }
