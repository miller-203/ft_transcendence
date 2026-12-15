import { clearLegacyStorage, clearAuthSession, readStoredUser, saveAuthSession } from '../config/authStorage'

export default function useAuth() {
  clearLegacyStorage()
  const user = readStoredUser()
  return {
    isAuthenticated: Boolean(user.id),
    user,
    signIn: saveAuthSession,
    signOut: clearAuthSession,
  }
}
