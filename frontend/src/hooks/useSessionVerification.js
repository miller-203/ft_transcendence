import { useEffect, useState } from 'react'
import { verifySession } from '../api/client'
import { readStoredUser } from '../config/authStorage'
import { showLoginError } from '../utils/loginError'
import { notify, RequestError } from '../utils/notifications'

export default function useSessionVerification() {
  const [cached] = useState(readStoredUser)
  const [user, setUser] = useState(null)
  useEffect(() => {
    if (!cached.id) return
    const controller = new AbortController()
    verifySession(controller.signal)
      .then((identity) => {
        if (controller.signal.aborted) return
        if (identity.id !== cached.id) {
          showLoginError('Your account changed. Please sign in again.')
          return
        }
        const user = { ...identity }
        for (const field of ['firstName', 'lastName', 'username', 'email', 'avatar', 'bio']) {
          if (typeof cached[field] === 'string') user[field] = cached[field]
        }
        setUser(user)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        if (err instanceof RequestError) {
          showLoginError(err.message)
          return
        }
        setUser(cached)
        notify('Could not verify your session. Please try again.')
      })
    return () => controller.abort()
  }, [cached])
  return { user, verifying: Boolean(cached.id && !user) }
}
