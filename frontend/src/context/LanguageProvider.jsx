import { useEffect, useState } from 'react'
import { LanguageContext } from './LanguageContext'
import en from '../i18n/locales/en.json'
import fr from '../i18n/locales/fr.json'
import ar from '../i18n/locales/ar.json'

const translations = { en, fr, ar }
const sourceKeys = new Map(Object.entries(en).map(([key, text]) => [text, key]))

function initialLanguage() {
  try {
    const saved = localStorage.getItem('language')
    return Object.hasOwn(translations, saved) ? saved : 'en'
  } catch {
    return 'en'
  }
}

export default function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(initialLanguage)

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('language', language)
    } catch {
      // Switching still works when browser storage is unavailable.
    }
  }, [language])

  function t(key, values = {}) {
    const dictionary = translations[language] ?? translations.en
    const text = Object.hasOwn(dictionary, key) ? dictionary[key]
      : Object.hasOwn(translations.en, key) ? translations.en[key] : String(key)
    return text.replace(/\{(\w+)\}/g, (match, name) =>
      Object.hasOwn(values, name) ? String(values[name]) : match
    )
  }

  function tr(source, values = {}) {
    const key = sourceKeys.get(source)
    return key ? t(key, values) : source
  }

  function tError(message, fallback) {
    // Translate known UI/API errors, including important retry warnings.
    const key = sourceKeys.get(message)
    return key ? t(key) : language === 'en' && message ? message : t(fallback)
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tr, tError }}>
      {children}
    </LanguageContext.Provider>
  )
}
