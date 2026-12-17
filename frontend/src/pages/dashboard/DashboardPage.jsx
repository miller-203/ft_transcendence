
import { useState } from 'react'
import useAuth from '../../hooks/useAuth'
import { API_URL } from '../../config/env'
import '../../assets/styles/dashboard.css'

import Header from '../../components/layout/Header'
import Sidebar from '../../components/layout/Sidebar'
import Footer from '../../components/layout/Footer'

import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
import ContinueLearning from '../../components/features/dashboard/ContinueLearning'
import BrowseCourses from '../../components/features/dashboard/BrowseCourses'
import ActivitySidebar from '../../components/features/dashboard/ActivitySidebar'
import CourseLessonsModal from '../../components/features/dashboard/CourseLessonsModal'

export default function DashboardPage({ navigate }) {
  const { user, signOut: clearSession } = useAuth()

  const [newlyEnrolledIds, setNewlyEnrolledIds] = useState([])
  const [selectedCourse, setSelectedCourse] = useState(null)

  function handleSignOut() {
    fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {})

    clearSession()
    navigate('/login', { replace: true })
  }

  function handleCourseStarted(courseId) {
    setNewlyEnrolledIds((prev) =>
      prev.includes(courseId) ? prev : [...prev, courseId]
    )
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
          userType={user?.type}
          userRole={user?.role}
        />

        <main className="main-content">
          <WelcomeSection user={user} />

          <ContinueLearning
            externalCourseIds={newlyEnrolledIds}
          />

          <BrowseCourses
            onCourseStarted={handleCourseStarted}
            onSelectCourse={setSelectedCourse}
          />
        </main>

        <div className="activity-sidebar">
          <CourseLessonsModal
            course={selectedCourse}
            onClose={() => setSelectedCourse(null)}
          />

          <ActivitySidebar />
        </div>
      </div>

      <Footer />
    </div>
  )
}



// import { useState } from 'react'
// import useAuth from '../../hooks/useAuth'
// import { API_URL } from '../../config/env'
// import '../../assets/styles/dashboard.css'
// import Header from '../../components/layout/Header'
// import Sidebar from '../../components/layout/Sidebar'
// import Footer from '../../components/layout/Footer'
// import WelcomeSection from '../../components/features/dashboard/WelcomeSection'
// import ContinueLearning from '../../components/features/dashboard/ContinueLearning'
// import BrowseCourses from '../../components/features/dashboard/BrowseCourses'
// import ActivitySidebar from '../../components/features/dashboard/ActivitySidebar'
// import CourseLessonsModal from '../../components/features/dashboard/CourseLessonsModal'




// export default function DashboardPage({ navigate }) {
//   const { user, signOut: clearSession } = useAuth()
//   const [newlyEnrolledIds, setNewlyEnrolledIds] = useState([])
//   const [selectedCourse, setSelectedCourse] = useState(null)

//   function handleSignOut() {
//     fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
//     clearSession()
//     navigate('/login', { replace: true })
//   }

//   return (
//     <div className="student-home">
//       <Header
//         user={user}
//         onSignOut={handleSignOut}
//         navigate={navigate}
//       />

//       <div className="dashboard-layout">
//         <Sidebar navigate={navigate} userType={user?.type} />

//         <main className="main-content">
//           <WelcomeSection user={user} />

//           {/* <ContinueLearning externalCourseIds={newlyEnrolledIds} />

//           <BrowseCourses
//             onCourseStarted={(courseId) =>
//               setNewlyEnrolledIds((prev) => (prev.includes(courseId) ? prev : [...prev, courseId]))
//             }
//             onSelectCourse={(course) => setSelectedCourse(course)}
//           /> */}
//         </main>

//         <div className="activity-sidebar">
//           <CourseLessonsModal
//             course={selectedCourse}
//             onClose={() => setSelectedCourse(null)}
//           />
//           <ActivitySidebar />
//         </div>
//       </div>  

//       <Footer />
//     </div>
//   )
// }