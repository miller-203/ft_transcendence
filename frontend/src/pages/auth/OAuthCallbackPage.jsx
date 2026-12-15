import { isBanMessage } from '../../api/client'
import { useEffect, useState } from 'react'
import { homePathFor } from '../../config/authStorage'
import useAuth from '../../hooks/useAuth'

export default function OAuthCallbackPage({ navigate }) {
  const { signIn } = useAuth()
  const [callbackData] = useState(() => {
    const values = new URLSearchParams(window.location.hash.slice(1))
    return { user: values.get('user'), error: values.get('error') }
  })
  const [error, setError] = useState(() => {
    if (callbackData.user) return ''
    return callbackData.error || 'Google sign-in could not be completed. Please try again.'
  })

  useEffect(() => {
    window.history.replaceState({}, '', '/auth/callback')
    if (isBanMessage(callbackData.error)) {
      window.dispatchEvent(new Event('account-banned'))
      return
    }
    if (!callbackData.user) return

    let active = true
    Promise.resolve()
      .then(() => {
        if (!active) return
        const user = JSON.parse(callbackData.user)
        if (!user?.id) throw new Error('Missing user')
        signIn(user)
        navigate(homePathFor(user.role), { replace: true })
      })
      .catch(() => {
        if (active) setError('Could not save your sign-in. Please try again.')
      })
    return () => { active = false }
  }, [callbackData, navigate, signIn])

  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div className="max-w-md">
        {error ? <><h1 className="mb-3 text-2xl font-bold text-slate-900">Sign-in failed</h1><p className="mb-5 text-sm text-rose-700" role="alert">{error}</p><button className="font-semibold text-violet-700 hover:underline" onClick={() => navigate('/login')}>Back to sign in</button></> : <p className="text-sm text-slate-600">Finishing Google sign-in…</p>}
      </div>
    </main>
  )
}
