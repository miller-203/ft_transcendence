import { useLanguage } from '../../context/LanguageContext'

const languages = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'fr', label: 'FR', name: 'Français' },
  { code: 'ar', label: 'العربية', name: 'العربية' },
]

export default function LanguageSwitcher({ dark = false }) {
  const { language, setLanguage, t } = useLanguage()

  return (
    <div className={`language-switcher${dark ? ' language-switcher-dark' : ''}`} role="group" aria-label={t('languageSelector')}>
      {languages.map(item => (
        <button
          key={item.code}
          type="button"
          lang={item.code}
          title={item.name}
          aria-pressed={language === item.code}
          onClick={() => setLanguage(item.code)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
