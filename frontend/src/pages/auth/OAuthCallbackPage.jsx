import { showLoginError, bannedMessage } from '../../utils/loginError'
import { useEffect, useState } from 'react'
import { homePathFor } from '../../config/authStorage'
import useAuth from '../../hooks/useAuth'

export default function OAuthCallbackPage({ navigate }) {
  const { signIn } = useAuth()
  const [callbackData] = useState(() => {
    const values = new URLSearchParams(window.location.hash.slice(1))
    return { user: values.get('user'), error: values.get('error') }
  })

  useEffect(() => {
    window.history.replaceState({}, '', '/auth/callback')
    let active = true
    queueMicrotask(() => {
      if (!active) return
      if (callbackData.error || !callbackData.user) {
        // Only display known messages from the URL fragment.
        const message = callbackData.error
        if (message === bannedMessage || message === bannedMessage + '.') showLoginError(bannedMessage)
        else if (
          message === 'Google sign-in was cancelled.' ||
          message === 'Your Google account must have a verified email.'
        )
          showLoginError(message)
        else showLoginError('Google sign-in could not be completed. Please try again.')
        return
      }
      try {
        const user = JSON.parse(callbackData.user)
        if (typeof user?.id !== 'string' || !user.id) throw new Error('Missing user')
        signIn(user)
        navigate(homePathFor(user.role, user.type), { replace: true })
      } catch {
        showLoginError('Could not save your sign-in. Please try again.')
      }
    })
    return () => {
      active = false
    }
  }, [callbackData, navigate, signIn])

  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <p className="text-sm text-slate-600">Finishing Google sign-in…</p>
    </main>
  )
}
