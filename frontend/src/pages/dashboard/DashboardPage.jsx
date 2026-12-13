import useAuth from '../../hooks/useAuth'
import { API_URL } from '../../config/env'
import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
import ContinueLearning from '../../components/features/dashboard/ContinueLearning'
import BrowseCourses from '../../components/features/dashboard/BrowseCourses'

export default function DashboardPage({ navigate }) {
  const { user, signOut: clearSession } = useAuth()

  function signOut() {
    fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-slate-50 px-6 sm:px-12 lg:px-24">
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
      <ContinueLearning />
      <BrowseCourses />
    </main>
  )
}


// import Footer from '../../components/layout/Footer'
// import Header from '../../components/layout/Header'
// import Sidebar from '../../components/layout/Sidebar'
// import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
// import { API_URL } from '../../config/env'
// import useAuth from '../../hooks/useAuth'
// import '../../assets/styles/dashboard.css'

// export default function DashboardPage({ navigate }) {
//   const { user, signOut: clearSession } = useAuth()

//   function signOut() {
//     fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
//     clearSession()
//     navigate('/login', { replace: true })
//   }

//   return (
//     <div className="student-home">
//       <Header user={user} onSignOut={signOut} />

//       <div className="dashboard-layout">
//         <Sidebar />

//         <main className="main-content">
//           <WelcomeSection name={user.firstName || user.username || 'learner'} />
//         </main>
//       </div>

//       <Footer />
//     </div>
//   )
// }

// import useAuth from '../../hooks/useAuth'
// import { API_URL } from '../../config/env'

// export default function DashboardPage({ navigate }) {
//   const { user, signOut: clearSession } = useAuth()
//   function signOut() {
//     fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
//     clearSession()
//     navigate('/login', { replace: true })
//   }

//   return (
//     <main className="min-h-screen bg-slate-50 px-6 sm:px-12 lg:px-24">
//       <header className="flex h-20 items-center justify-between border-b border-slate-200">
//         <a className="text-xl font-extrabold tracking-tight text-violet-950" href="/dashboard">LearnHub</a>
//         <button className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-violet-800 hover:bg-violet-50" onClick={signOut}>Sign out</button>
//       </header>
//       <section className="mx-auto mt-20 max-w-3xl rounded-2xl border border-slate-100 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-12">
//         <p className="mb-3 text-xs font-extrabold tracking-[0.16em] text-violet-700">YOUR LEARNING SPACE</p>
//         <h1 className="mb-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Welcome, {user.firstName || user.username || 'learner'}.</h1>
//         <p className="text-sm leading-6 text-slate-500">Your account is ready. Head to your dashboard to continue learning.</p>
//       </section>
//     </main>
//   )
// }
