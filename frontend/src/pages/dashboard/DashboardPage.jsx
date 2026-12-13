import useAuth from '../../hooks/useAuth'
import { API_URL } from '../../config/env'
import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
import ContinueLearning from '../../components/features/dashboard/ContinueLearning'
import BrowseCourses from '../../components/features/dashboard/BrowseCourses'
import ActivitySidebar from '../../components/features/dashboard/ActivitySidebar'

export default function DashboardPage({ navigate }) {
  const { user, signOut: clearSession } = useAuth()

  function signOut() {
    fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 pb-12 sm:px-12 lg:px-24">
      <header className="flex h-20 items-center justify-between border-b border-slate-200">
        <a className="text-xl font-extrabold tracking-tight text-violet-950" href="/dashboard">LearnHub</a>
        <button
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-violet-800 hover:bg-violet-50"
          onClick={signOut}
        >
          Sign out
        </button>
      </header>

      <WelcomeSection user={user} />

      <div className="mx-auto mt-10 grid max-w-6xl gap-8 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <ContinueLearning />
          <BrowseCourses />
        </div>
        <div className="lg:col-span-1">
          <ActivitySidebar />
        </div>
      </div>
    </main>
  )
}