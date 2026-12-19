import { useNavigate } from 'react-router-dom'
import Header from '../../components/layout/Header'

import '../../assets/styles/dashboard.css'
import '../../assets/styles/teacherDashboard.css'

export default function TeacherDashboardPage({ user, signOut }) {

  const navigate = useNavigate()

  return (
    <div className="teacher-dashboard">

      <Header
        user={user}
        navigate={navigate}
        onSignOut={signOut}
        variant="teacher"
      />

      <main className="teacher-main-content">
        <h1>Teacher Dashboard</h1>
      </main>

    </div>
  )
}
