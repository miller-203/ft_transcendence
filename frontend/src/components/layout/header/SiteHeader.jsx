import { API_URL } from '../../../config/env'
import { clearAuthSession } from '../../../config/authStorage'

export default function SiteHeader({ user, isAuthenticated, navigate }) {
  function logout() {
    fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
    clearAuthSession()
    window.dispatchEvent(new Event('auth-session-changed'))
    navigate('/login', { replace: true })
  }

  const homePath = isAuthenticated ? '/dashboard' : '/'
  return <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-sm shadow-slate-900/[.02] backdrop-blur">
    <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <a href={homePath} onClick={(event) => { event.preventDefault(); navigate(homePath) }} className="shrink-0 text-xl font-extrabold tracking-tight text-violet-950">
        LearnHub<span className="text-violet-600">.</span>
      </a>

      <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
        <a href={homePath} onClick={(event) => { event.preventDefault(); navigate(homePath) }} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-violet-50 hover:text-violet-800">Home</a>
        <a href="/public-api" onClick={(event) => { event.preventDefault(); navigate('/public-api') }} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-violet-50 hover:text-violet-800">Public API</a>
        <a href="/privacy-policy" onClick={(event) => { event.preventDefault(); navigate('/privacy-policy') }} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-violet-50 hover:text-violet-800">Privacy</a>
        <a href="/terms-of-service" onClick={(event) => { event.preventDefault(); navigate('/terms-of-service') }} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-violet-50 hover:text-violet-800">Terms</a>
      </nav>

      {/* {isAuthenticated ? <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden items-center gap-2 sm:flex">
          <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-9 w-9 rounded-full bg-violet-50 object-cover" />
          <span className="max-w-36 truncate text-sm font-semibold text-slate-700">{user.username || user.firstName || 'Learner'}</span>
        </div>
        <button onClick={logout} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-800 sm:text-sm">Log out</button>
      </div> : <div className="flex shrink-0 items-center gap-2">
        <button onClick={() => navigate('/login')} className="rounded-lg px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">Log in</button>
        <button onClick={() => navigate('/register')} className="rounded-lg bg-violet-700 px-3 py-2 text-sm font-bold text-white transition hover:bg-violet-800 sm:px-4">Get started</button>
      </div>} */}
    </div>
  </header>
}
