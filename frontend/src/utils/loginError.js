export const bannedMessage = 'This account is not allowed to sign in'
export const expiredMessage = 'Your session has expired. Please sign in again.'

export function showLoginError(message) {
  const detail = {
    message:
      message === bannedMessage ? 'Your account is banned' : message,
  }
  window.dispatchEvent(new CustomEvent('login-error', { detail }))
}
