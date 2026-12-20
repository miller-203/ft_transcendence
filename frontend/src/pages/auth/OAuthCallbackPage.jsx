import LanguageSwitcher from '../../components/ui/LanguageSwitcher'
import { useLanguage } from '../../context/LanguageContext'
import { useLocation, useNavigate } from 'react-router-dom'
import { showLoginError, bannedMessage } from '../../utils/loginError'
import { useEffect, useState } from 'react'
import { saveAuthSession } from '../../config/authStorage'

export default function OAuthCallbackPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { hash } = useLocation()
  const [callbackData] = useState(() => {
    const values = new URLSearchParams(hash.slice(1))
    return { user: values.get('user'), error: values.get('error') }
  })

  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (!active) return
      if (callbackData.error || !callbackData.user) {
        // Only display known messages from the URL fragment.
        const message = callbackData.error
        if (message === bannedMessage || message === bannedMessage + '.') showLoginError(bannedMessage)
        else if (
          message === 'Please register and accept the Privacy Policy first.' ||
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
        saveAuthSession(user)
        navigate('/dashboard', { replace: true })
      } catch {
        showLoginError('Could not save your sign-in. Please try again.')
      }
    })
    return () => {
      active = false
    }
  }, [callbackData, navigate])

  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div className="flex flex-col items-center gap-4"><LanguageSwitcher /><p className="text-sm text-slate-600">{t('finishingGoogle')}</p></div>
    </main>
  )
}
