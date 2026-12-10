import { clearAuthSession, readStoredUser, saveAuthSession } from '../config/authStorage'

export default function useAuth() {
  window.localStorage.removeItem('token')
  window.localStorage.removeItem('learnhub_user')
  window.sessionStorage.removeItem('token')
  const user = readStoredUser()
  return {
    isAuthenticated: Boolean(user.id),
    user,
    signIn: saveAuthSession,
    signOut: clearAuthSession,
  }
}
