import { useState } from 'react'
import useAuth from '../../hooks/useAuth'
import { logoutRequest } from '../../api/client'
import '../../assets/styles/dashboard.css'

import Header from '../../components/layout/Header'
import Sidebar from '../../components/layout/Sidebar'
import Footer from '../../components/layout/Footer'

import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
import BrowseCourses from '../../components/features/dashboard/BrowseCourses'
import ActivitySidebar from '../../components/features/dashboard/ActivitySidebar'
import CourseLessonsModal from '../../components/features/dashboard/CourseLessonsModal'



export default function DashboardPage({ navigate }) {
  const { user, signOut: clearSession } = useAuth()

  const [selectedCourse, setSelectedCourse] = useState(null)

  async function handleSignOut() {
    await logoutRequest()
    clearSession()

    window.dispatchEvent(new Event('auth-session-changed'))

    navigate('/login', { replace: true })
  }

  return (
    <div className="student-home">

      <Header
        user={user}
        onSignOut={handleSignOut}
        navigate={navigate}
      />

      <div className="dashboard-layout">

        <Sidebar
          navigate={navigate}
          userType={user.type}
          userRole={user.role}
        />

        <main className="main-content">

          <WelcomeSection user={user} />

          {user.type === 'STUDENT' && (
            <BrowseCourses
              onSelectCourse={setSelectedCourse}
              navigate={navigate}
            />
          )}

        </main>

        <div className="activity-sidebar">

          {selectedCourse && (
            <CourseLessonsModal
              key={selectedCourse.id}
              course={selectedCourse}
              onClose={() => setSelectedCourse(null)}
            />
          )}

          <ActivitySidebar user={user} />

        </div>

      </div>

      <Footer navigate={navigate} />

    </div>
  )
}

