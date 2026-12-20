import { useNavigate } from 'react-router-dom'
import '../../assets/styles/dashboard.css'

import Header from '../../components/layout/Header'
import Sidebar from '../../components/layout/Sidebar'
import Footer from '../../components/layout/Footer'

import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
import BrowseCourses from '../../components/features/dashboard/BrowseCourses'
import ActivitySidebar from '../../components/features/dashboard/ActivitySidebar'


export default function DashboardPage({ user, signOut }) {
  const navigate = useNavigate()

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

          <BrowseCourses
            onSelectCourse={(course) => navigate(`/learn/${course.id}`)}
          />

        </main>

        <div className="activity-sidebar">

          <ActivitySidebar user={user} />

        </div>

      </div>

      <Footer navigate={navigate} />

    </div>
  )
}

