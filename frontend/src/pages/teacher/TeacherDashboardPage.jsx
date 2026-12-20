import { useLanguage } from '../../context/LanguageContext'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createCourse, updateCourse, deleteCourse } from '../../api/teacherApi'
import Header from '../../components/layout/Header'
import TeacherSidebar from '../../components/layout/TeacherSidebar'
import MyCourses from '../../components/features/teacher/MyCourses'
import CourseForm from '../../components/features/teacher/CourseForm'
import CourseLessons from '../../components/features/teacher/CourseLessons'
import FileLibrary from '../../components/features/teacher/FileLibrary'
import ConfirmationDialog from '../../components/features/teacher/TeacherConfirmationDialog'
import '../../assets/styles/teacherDashboard.css'

const sectionTitles = {
  courses: 'myCourses',
  'new-course': 'newCourse',
  files: 'fileLibrary',
}

export default function TeacherDashboardPage({ user, signOut }) {
  const { t, tError } = useLanguage()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('courses')
  const [coursesRevision, setCoursesRevision] = useState(0)
  const [editingCourse, setEditingCourse] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const isEditing = activeSection === 'courses' && editingCourse !== null

  function handleSectionChange(section) {
    setEditingCourse(null)
    setSelectedCourse(null)
    setActiveSection(section)
  }

  async function handleCreateCourse(values) {
    await createCourse(values)
    setCoursesRevision(revision => revision + 1)
    setActiveSection(current => current === 'new-course' ? 'courses' : current)
  }

  function handleEditCourse(course) {
    setSelectedCourse(null)
    setEditingCourse(course)
  }

  async function handleUpdateCourse(values) {
    const course = editingCourse
    await updateCourse(course.id, values)
    setCoursesRevision(revision => revision + 1)
    setEditingCourse(current => current === course ? null : current)
  }

  function requestDeleteCourse(course) {
    setDeleteError('')
    setPendingDelete(course)
  }

  function cancelDeleteCourse() {
    if (deleting) return
    setPendingDelete(null)
    setDeleteError('')
  }

  async function handleDeleteCourse() {
    if (!pendingDelete || deleting) return

    setDeleting(true)
    setDeleteError('')

    try {
      const courseId = pendingDelete.id
      await deleteCourse(courseId)
      setSelectedCourse(current => current?.id === courseId ? null : current)
      setPendingDelete(null)
      setCoursesRevision(revision => revision + 1)
    } catch (err) {
      setDeleteError(err.message || 'Could not delete course.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="teacher-dashboard">
      <Header
        user={user}
        navigate={navigate}
        variant="teacher"
      />

      <div className="teacher-dashboard-layout">
        <TeacherSidebar
          activeSection={activeSection}
          onSectionChange={handleSectionChange}
          onSignOut={signOut}
        />

        <main className="teacher-main-content">
          <header className="teacher-section-header">
            <div className="teacher-section-heading">
              <h1>{isEditing ? t('editCourse') : t(sectionTitles[activeSection])}</h1>

              {activeSection === 'courses' && !isEditing && (
                <p>{t('createEditContent')}</p>
              )}
            </div>

            {activeSection === 'courses' && !isEditing && (
              <button
                type="button"
                className="teacher-primary-button"
                onClick={() => handleSectionChange('new-course')}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                {t('newCourse')}
              </button>
            )}
          </header>

          {activeSection === 'courses' && !isEditing && (
            <MyCourses
              key={coursesRevision}
              onEdit={handleEditCourse}
              onDelete={requestDeleteCourse}
              onSelect={setSelectedCourse}
              selectedCourseId={selectedCourse?.id}
            />
          )}

          {activeSection === 'courses' && !isEditing && selectedCourse && (
            <CourseLessons
              key={selectedCourse.id}
              course={selectedCourse}
              onClose={() => setSelectedCourse(null)}
              onLessonsChanged={() => setCoursesRevision(revision => revision + 1)}
            />
          )}

          {isEditing && (
            <CourseForm
              key={editingCourse.id}
              course={editingCourse}
              onSave={handleUpdateCourse}
              onCancel={() => setEditingCourse(null)}
            />
          )}

          {activeSection === 'files' && <FileLibrary />}

          {activeSection === 'new-course' && (
            <CourseForm
              onSave={handleCreateCourse}
              onCancel={() => setActiveSection('courses')}
            />
          )}
        </main>
      </div>

      {pendingDelete && (
        <ConfirmationDialog
          title={t('deleteCourseQuestion')}
          message={t('deleteCourseMessage', { title: pendingDelete.title })}
          confirmLabel={deleting ? t('deleting') : t('deleteCourse')}
          busy={deleting}
          error={deleteError ? tError(deleteError, 'deleteCourseError') : ''}
          onClose={cancelDeleteCourse}
          onConfirm={handleDeleteCourse}
        />
      )}
    </div>
  )
}
