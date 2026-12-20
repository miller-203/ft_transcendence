import { useLanguage } from '../../context/LanguageContext'
import { useLocation } from 'react-router-dom'
import './Footer.css'

function Footer({ navigate }) {
  const { t } = useLanguage()
  const { pathname } = useLocation()
  if (pathname === '/') return null

  return (
    <footer className="app-footer">
      <a href="/privacy-policy" onClick={(e) => {
        e.preventDefault()
        navigate('/privacy-policy')
      }}>{t('privacyPolicy')}</a>
      <a href="/terms-of-service" onClick={(e) => {
        e.preventDefault()
        navigate('/terms-of-service')
      }}>{t('termsOfService')}</a>
    </footer>
  )
}

export default Footer
