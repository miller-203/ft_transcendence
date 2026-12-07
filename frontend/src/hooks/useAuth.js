import { clearAuthSession, readStoredUser, saveAuthSession, AUTH_TOKEN_KEY } from '../config/authStorage'

export default function useAuth() {
  return {
    token: window.localStorage.getItem(AUTH_TOKEN_KEY),
    user: readStoredUser(),
    signIn: saveAuthSession,
    signOut: clearAuthSession,
  }
}
