import LanguageSwitcher from '../../ui/LanguageSwitcher'
import { useLanguage } from '../../../context/LanguageContext'
import { useNavigate } from 'react-router-dom'
export default function StatusPage({ code, title, message, action, showLanguageSelector = false }) {
  const { tr } = useLanguage()
  const navigate = useNavigate()
  return (
    <main className="grid min-h-screen place-items-center bg-gray-100 px-6 text-center">
      <section>
        {showLanguageSelector && <div className="mb-5 flex justify-center"><LanguageSwitcher /></div>}
        <p className="mb-2 text-sm font-bold tracking-widest text-violet-700">{code}</p>
        <h1 className="mb-4 text-4xl font-bold text-slate-900">{tr(title)}</h1>
        <p className="text-lg text-gray-700">{tr(message)}</p>
        <button
          className="mt-4 rounded-md bg-violet-700 px-4 py-2 text-white hover:bg-violet-800 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
          onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true }))}
        >
          {tr(action)}
        </button>
      </section>
    </main>
  )
}
