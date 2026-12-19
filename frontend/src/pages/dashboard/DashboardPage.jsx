import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../../assets/styles/dashboard.css'

import Header from '../../components/layout/Header'
import Sidebar from '../../components/layout/Sidebar'
import Footer from '../../components/layout/Footer'

import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
import BrowseCourses from '../../components/features/dashboard/BrowseCourses'
import ActivitySidebar from '../../components/features/dashboard/ActivitySidebar'
import CourseLessonsModal from '../../components/features/dashboard/CourseLessonsModal'



export default function DashboardPage({ user, signOut }) {
  const navigate = useNavigate()

  const [selectedCourse, setSelectedCourse] = useState(null)

  return (
    <div className="student-home">

      <Header
        user={user}
        onSignOut={signOut}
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

