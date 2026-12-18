export function notify(message, failed = true) {
  window.dispatchEvent(new CustomEvent('notification', { detail: { message, failed } }))
}

export function reportError(error, fallback = 'Unable to complete your request. Please try again.') {
  if (import.meta.env.DEV) console.debug(error)
  const message = error instanceof RequestError ? error.message : fallback
  notify(message)
  return message
}

export class RequestError extends Error {}
