import { useEffect, useState } from 'react'
import { verifySession } from '../api/client'
import { readStoredUser } from '../config/authStorage'
import { showLoginError } from '../utils/loginError'
import { RequestError, reportError } from '../utils/notifications'

export default function useSessionVerification() {
  const [cached, setCached] = useState(readStoredUser)
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')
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
        if (err instanceof RequestError) showLoginError(err.message)
        else setError(reportError(err, 'Could not verify your session. Please try again.'))
      })
    return () => controller.abort()
  }, [cached])
  function retry() {
    setError('')
    setCached({ ...cached })
  }
  return { user, verifying: Boolean(cached.id && !user), error, retry }
}
