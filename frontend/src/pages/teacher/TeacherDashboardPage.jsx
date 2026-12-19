import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Header from '../../components/layout/Header'
import TeacherSidebar from '../../components/layout/TeacherSidebar'

import '../../assets/styles/dashboard.css'
import '../../assets/styles/teacherDashboard.css'

const sectionTitles = {
  courses: 'My courses',
  'new-course': 'New course',
  files: 'File library',
}

export default function TeacherDashboardPage({ user, signOut }) {

  const navigate = useNavigate()

  const [activeSection, setActiveSection] = useState('courses')

  function handleSectionChange(section) {
    setActiveSection(section)
  }

  return (
    <div className="teacher-dashboard">

      <Header
        user={user}
        navigate={navigate}
        onSignOut={signOut}
        variant="teacher"
      />

      <div className="teacher-dashboard-layout">

        <TeacherSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          onSignOut={signOut}
        />

        <main className="teacher-main-content">

          <h1>{sectionTitles[activeSection]}</h1>

        </main>

      </div>

    </div>
  )
}
