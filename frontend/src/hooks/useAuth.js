import { clearAuthSession, readStoredUser, saveAuthSession, AUTH_TOKEN_KEY } from '../config/authStorage'

export default function useAuth() {
  window.localStorage.removeItem(AUTH_TOKEN_KEY)
  window.localStorage.removeItem('learnhub_user')
  return {
    token: window.sessionStorage.getItem(AUTH_TOKEN_KEY),
    user: readStoredUser(),
    signIn: saveAuthSession,
    signOut: clearAuthSession,
  }
}
