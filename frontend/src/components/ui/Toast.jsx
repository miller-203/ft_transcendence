import { useLanguage } from '../../context/LanguageContext'
import { useEffect, useState } from 'react'

export default function Toast() {
  const { tr, tError } = useLanguage()
  const [notice, setNotice] = useState(null)
  useEffect(() => {
    function show({ detail }) {
      setNotice(detail)
    }
    window.addEventListener('notification', show)
    return () => window.removeEventListener('notification', show)
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 3000)
    return () => clearTimeout(timer)
  }, [notice])
  if (!notice) return null
  return (
    <div
      role={notice.failed ? 'alert' : 'status'}
      className={`pointer-events-none fixed top-4 end-4 z-[1000] flex w-fit max-w-[min(24rem,calc(100vw-2rem))] items-center gap-3 rounded-xl px-5 py-4 text-base font-semibold text-white shadow-xl sm:top-6 sm:end-6 ${notice.failed ? 'bg-red-700' : 'bg-green-700'}`}
    >
      <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border-2 border-white font-bold leading-none">
        {notice.failed ? '!' : '✓'}
      </span>
      <span className="min-w-0 wrap-anywhere">{notice.failed ? tError(notice.message, 'genericError') : tr(notice.message)}</span>
    </div>
  )
}
