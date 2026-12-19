import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Header from '../../components/layout/Header'
import TeacherSidebar from '../../components/layout/TeacherSidebar'
import MyCourses from '../../components/features/teacher/MyCourses'
import CourseForm from '../../components/features/teacher/CourseForm'
import { createCourse, updateCourse, deleteCourse } from '../../api/teacherApi'
import ConfirmationDialog from '../../components/features/admin/ConfirmationDialog'
import CourseLessons from '../../components/features/teacher/CourseLessons'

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
  const [coursesRevision, setCoursesRevision] = useState(0)
  const [editingCourse, setEditingCourse] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)

  const [deleteError, setDeleteError] = useState('')

    function requestDeleteCourse(course) {

        setDeleteError('')
        setPendingDelete(course)

    }

    function cancelDeleteCourse() {

        setPendingDelete(null)

    }

    
    async function handleDeleteCourse() {

      if (!pendingDelete) return

      const courseId = pendingDelete.id

      try {

        await deleteCourse(courseId)

        setSelectedCourse(current =>
          current?.id === courseId ? null : current
        )

        setCoursesRevision(revision => revision + 1)

      } catch (err) {

        setDeleteError(
          err.message || 'Could not delete course.'
        )

      } finally {

        setPendingDelete(null)

      }
    }

    function handleEditCourse(course) {

        setSelectedCourse(null)
        setEditingCourse(course)

    }

    async function handleUpdateCourse(values) {

        const courseId = editingCourse.id

        await updateCourse(courseId, values)

        setCoursesRevision(revision => revision + 1)

        setEditingCourse(current =>
            current?.id === courseId ? null : current
        )

    }

    function handleCancelEdit() {

        setEditingCourse(null)

    }

    function handleSectionChange(section) {

        setEditingCourse(null)
        setSelectedCourse(null)
        setActiveSection(section)

    }

    async function handleCreateCourse(values) {

        await createCourse(values)

        setCoursesRevision(revision => revision + 1)

        setActiveSection(current =>
          current === 'new-course' ? 'courses' : current
        )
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

            {deleteError && (
              <p role="alert" className="teacher-form-error">
                {deleteError}
              </p>
            )}

            <h1>
              {editingCourse
                ? 'Edit course'
                : sectionTitles[activeSection]}
            </h1>

            {activeSection === 'courses' && !editingCourse && (
             
                <MyCourses
                  key={coursesRevision}
                  onEdit={handleEditCourse}
                  onDelete={requestDeleteCourse}
                  onSelect={setSelectedCourse}
                  selectedCourseId={selectedCourse?.id}
                />
            
            )}

            {activeSection === 'courses' &&
              !editingCourse &&
              selectedCourse && (
            
                <CourseLessons
                  key={selectedCourse.id}
                  course={selectedCourse}
                  onClose={() => setSelectedCourse(null)}
                />
            
            )}

            {activeSection === 'courses' && editingCourse && (
            
              <CourseForm
                key={editingCourse.id}
                course={editingCourse}
                onSave={handleUpdateCourse}
                onCancel={handleCancelEdit}
              />
            
            )}

            {activeSection === 'new-course' && (

                <CourseForm
                    onSave={handleCreateCourse}
                />

            )}

        </main>

      </div>


        {pendingDelete && (

          <ConfirmationDialog

            title="Delete course?"

            message={`Deleting "${pendingDelete.title}" will also delete its lessons and attachments. This action cannot be undone.`}

            confirmLabel="Delete course"

            onClose={cancelDeleteCourse}

            onConfirm={handleDeleteCourse}

          />

        )}

    </div>
  )
}
