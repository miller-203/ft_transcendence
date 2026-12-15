import { useState, useEffect } from 'react'
import { verifySession } from '../api/client'
import { clearAuthSession } from '../config/authStorage'

export default function useSessionVerification(isAuthenticated, userId) {
  const [verifiedUserId, setVerifiedUserId] = useState(null)
  const [rejectedUserId, setRejectedUserId] = useState(null)
  const [verificationError, setVerificationError] = useState('')
  const [verificationAttempt, setVerificationAttempt] = useState(0)

  useEffect(() => {
    const onSessionChanged = () => {
      setRejectedUserId(null)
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
        if (!active || verified === null) return
        if (verified === 'banned') {
          window.dispatchEvent(new Event('account-banned'))
          return
        }
        if (verified === false) {
          clearAuthSession()
          setRejectedUserId(userId)
          setVerifiedUserId(null)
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

  const currentSession = isAuthenticated && rejectedUserId !== userId && verifiedUserId === userId
  const verifying = isAuthenticated && rejectedUserId !== userId && !currentSession
  function retry() {
    setVerificationAttempt((attempt) => attempt + 1)
  }
  return { currentSession, verifying, verificationError, retry }
}
