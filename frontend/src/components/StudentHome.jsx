import Header from './Header'
import Sidebar from './Sidebar'
import WelcomeSection from './WelcomeSection'
import ContinueLearning from './ContinueLearning'
import BrowseCourses from './BrowseCourses'
import ActivitySidebar from './ActivitySidebar'
import Footer from './Footer'

import './styles/student-home.css'

function StudentHome() {
  return (
    <div className="student-home">
      <Header />

      <div className="dashboard-layout">
        <Sidebar />

        <main className="main-content">
          <WelcomeSection />
          <ContinueLearning />
          <BrowseCourses />
        </main>

        <ActivitySidebar />
      </div>

      <Footer />
    </div>
  )
}

export default StudentHome