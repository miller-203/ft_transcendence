import { useState } from 'react'
import LeftNavbar from '../../components/layout/navbar/LeftNavbar'
import RightNavbar from '../../components/layout/navbar/RightNavbar'
import useAuth from '../../hooks/useAuth'
import { API_URL } from '../../config/env'

export default function DashboardPage({ navigate }) {
  const { user, signOut: clearSession } = useAuth()
  const [active, setActive] = useState('home')
  function signOut() {
    fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
    clearSession()
    navigate('/login', { replace: true })
  }

  const title = active === 'profile' ? 'Profile settings' : active === 'lessons' ? 'My lessons' : 'Your learning space'
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-[1440px] gap-5 lg:grid-cols-[220px_minmax(0,1fr)_280px]">
        <LeftNavbar active={active} onNavigate={setActive} onLogout={signOut} canManage={user.role === 'ADMIN' || user.role === 'MODERATOR'} onOpenAdmin={() => navigate('/admin')} />
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div><p className="text-xs font-extrabold tracking-[.16em] text-violet-700">LEARNHUB</p><h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1></div>
          </header>
          {active === 'home' && <div className="mt-8 rounded-2xl bg-violet-50 p-6 sm:p-8"><p className="mb-3 text-xs font-extrabold tracking-[.16em] text-violet-700">YOUR LEARNING SPACE</p><h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {user.firstName || user.username || 'learner'}.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">Your account is ready. Continue learning and keep track of your progress here.</p><button onClick={() => setActive('lessons')} className="mt-6 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-800">Explore my lessons</button></div>}
          {active === 'profile' && <div className="mt-8 max-w-2xl"><p className="text-sm leading-6 text-slate-500">Your account details are shown here. Profile editing will be available in a future update.</p><dl className="mt-6 grid gap-4 sm:grid-cols-2">{[['Name', [user.firstName, user.lastName].filter(Boolean).join(' ')], ['Username', user.username], ['Email', user.email], ['Account type', user.type]].map(([label, value]) => <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><dt className="text-xs font-semibold text-slate-500">{label}</dt><dd className="mt-2 text-sm font-bold text-slate-900">{value || '—'}</dd></div>)}</dl></div>}
          {active === 'lessons' && <div className="mt-8 rounded-xl border border-dashed border-slate-300 p-8 text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-xl text-violet-700">▤</div><h2 className="mt-4 font-bold">Your lessons are on their way</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">When you join a course, its lessons and progress will appear here.</p></div>}
        </section>
        <RightNavbar user={user} />
      </div>
    </main>
  )
}
