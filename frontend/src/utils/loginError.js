export const bannedMessage = 'This account is not allowed to sign in'
export const expiredMessage = 'Your session has expired. Please sign in again.'

export function showLoginError(message) {
  const banned = message === bannedMessage || message === bannedMessage + '.'
  const detail = banned
    ? {
        title: 'Your account is banned',
        message: 'You can’t sign in to LearnHub. If you think this is a mistake, contact an administrator.',
      }
    : { title: 'Sign-in failed', message: message || 'Please try signing in again.' }
  window.dispatchEvent(new CustomEvent('login-error', { detail }))
}
