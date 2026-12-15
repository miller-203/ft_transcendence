import { useState, useEffect } from 'react'
import { verifySession } from '../api/client'
import { bannedMessage, expiredMessage, showLoginError } from '../utils/loginError'

export default function useSessionVerification(isAuthenticated, userId) {
  const [verifiedUserId, setVerifiedUserId] = useState(null)
  const [verificationError, setVerificationError] = useState('')
  const [verificationAttempt, setVerificationAttempt] = useState(0)

  useEffect(() => {
    const onSessionChanged = () => {
      setVerifiedUserId(null)
      setVerificationError('')
      setVerificationAttempt((attempt) => attempt + 1)
    }
    window.addEventListener('auth-session-changed', onSessionChanged)
    return () => window.removeEventListener('auth-session-changed', onSessionChanged)
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return

    let active = true
    verifySession()
      .then((verified) => {
        if (!active) return
        if (verified !== true) {
          showLoginError(verified === 'banned' ? bannedMessage : expiredMessage)
          return
        }
        setVerificationError('')
        setVerifiedUserId(userId)
      })
      .catch((error) => {
        if (!active) return
        setVerificationError(error.message || 'Could not verify your session. Please try again.')
      })

    return () => {
      active = false
    }
  }, [isAuthenticated, userId, verificationAttempt])

  const currentSession = isAuthenticated && verifiedUserId === userId
  const verifying = isAuthenticated && !currentSession
  function retry() {
    setVerificationAttempt((attempt) => attempt + 1)
  }
  return { currentSession, verifying, verificationError, retry }
}
