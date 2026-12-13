import { useEffect, useState } from 'react'
import useAuth from '../../hooks/useAuth'
import { API_URL } from '../../config/env'
import '../../assets/styles/dashboard.css'
import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'
import TeacherSidebar from '../../components/features/teacher/TeacherSidebar'
import TeacherCourseForm from '../../components/features/teacher/TeacherCourseForm'
import TeacherCoursesTable from '../../components/features/teacher/TeacherCoursesTable'
import TeacherLessonEditor from '../../components/features/teacher/TeacherLessonEditor'
import {
  createCourseLesson,
  createTeacherCourse,
  deleteCourseLesson,
  deleteLessonFile,
  deleteTeacherCourse,
  fetchCourseLessons,
  fetchLessonFiles,
  fetchTeacherCourses,
  updateCourseLesson,
  updateTeacherCourse,
  uploadLessonFile,
} from '../../api/learningApi'

export default function TeacherDashboardPage({ navigate }) {
  const { user, signOut: clearSession } = useAuth()

  const [activeSection, setActiveSection] = useState('my-courses')
  const [courses, setCourses] = useState([])
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [editingCourse, setEditingCourse] = useState(null)

  const [selectedCourse, setSelectedCourse] = useState(null)
  const [lessons, setLessons] = useState([])
  const [loadingLessons, setLoadingLessons] = useState(false)
  const [editingLesson, setEditingLesson] = useState(null)
  const [lessonFiles, setLessonFiles] = useState([])

  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function loadCourses() {
    setLoadingCourses(true)
    setError('')
    try {
      const data = await fetchTeacherCourses({ limit: 50 })
      setCourses(Array.isArray(data) ? data : data.courses || [])
    } catch (err) {
      setError(err.message || 'Could not load your courses.')
    } finally {
      setLoadingCourses(false)
    }
  }

  useEffect(() => {
    loadCourses()
  }, [])

  async function handleSaveCourse(payload, courseId) {
    setError('')
    setNotice('')
    try {
      if (courseId) {
        await updateTeacherCourse(courseId, payload)
        setNotice('Course updated successfully.')
      } else {
        await createTeacherCourse(payload)
        setNotice('Course created successfully.')
      }
      setEditingCourse(null)
      setActiveSection('my-courses')
      await loadCourses()
    } catch (err) {
      setError(err.message || 'Could not save course.')
    }
  }

  async function handleDeleteCourse(courseId) {
    setError('')
    setNotice('')
    try {
      await deleteTeacherCourse(courseId)
      if (selectedCourse?.id === courseId) {
        setSelectedCourse(null)
        setLessons([])
        setEditingLesson(null)
      }
      setNotice('Course deleted.')
      await loadCourses()
    } catch (err) {
      setError(err.message || 'Could not delete course.')
    }
  }

  async function handleSelectCourseLessons(course) {
    setSelectedCourse(course)
    setEditingLesson(null)
    setLessonFiles([])
    setLoadingLessons(true)
    setError('')
    try {
      const data = await fetchCourseLessons(course.id)
      setLessons(Array.isArray(data) ? data : data.lessons || [])
    } catch (err) {
      setError(err.message || 'Could not load lessons.')
    } finally {
      setLoadingLessons(false)
    }
  }

  async function handleSelectLesson(lesson) {
    setEditingLesson(lesson)
    setError('')
    try {
      const data = await fetchLessonFiles(lesson.id)
      setLessonFiles(Array.isArray(data) ? data : data.files || [])
    } catch (err) {
      setError(err.message || 'Could not load lesson files.')
    }
  }

  async function handleSaveLesson(payload, lessonId) {
    if (!selectedCourse) return
    setError('')
    setNotice('')
    try {
      if (lessonId) {
        const updated = await updateCourseLesson(selectedCourse.id, lessonId, payload)
        setEditingLesson(updated.lesson || { ...editingLesson, ...payload })
        setNotice('Lesson updated.')
      } else {
        const created = await createCourseLesson(selectedCourse.id, payload)
        const newLesson = created.lesson || created
        setEditingLesson(newLesson)
        setLessonFiles([])
        setNotice('Lesson created. You can now attach files below.')
      }
      const data = await fetchCourseLessons(selectedCourse.id)
      setLessons(Array.isArray(data) ? data : data.lessons || [])
    } catch (err) {
      setError(err.message || 'Could not save lesson.')
    }
  }

  async function handleDeleteLesson(lessonId) {
    if (!selectedCourse) return
    setError('')
    setNotice('')
    try {
      await deleteCourseLesson(selectedCourse.id, lessonId)
      if (editingLesson?.id === lessonId) {
        setEditingLesson(null)
        setLessonFiles([])
      }
      setNotice('Lesson deleted.')
      const data = await fetchCourseLessons(selectedCourse.id)
      setLessons(Array.isArray(data) ? data : data.lessons || [])
    } catch (err) {
      setError(err.message || 'Could not delete lesson.')
    }
  }

  async function handleUploadFile(lessonId, file) {
    setError('')
    setNotice('')
    try {
      await uploadLessonFile(lessonId, file)
      setNotice('File uploaded.')
      const data = await fetchLessonFiles(lessonId)
      setLessonFiles(Array.isArray(data) ? data : data.files || [])
    } catch (err) {
      setError(err.message || 'File upload failed.')
    }
  }

  async function handleDeleteFile(lessonId, fileId) {
    setError('')
    setNotice('')
    try {
      await deleteLessonFile(lessonId, fileId)
      setNotice('File removed.')
      const data = await fetchLessonFiles(lessonId)
      setLessonFiles(Array.isArray(data) ? data : data.files || [])
    } catch (err) {
      setError(err.message || 'Could not delete file.')
    }
  }

  function handleSignOut() {
    fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {})
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="student-home">
      <Header
        user={user}
        viewBadge="4 · Teacher dashboard"
        onSignOut={handleSignOut}
        navigate={navigate}
      />

      <div className="dashboard-layout">
        <TeacherSidebar
          activeSection={activeSection}
          onSelectSection={(sec) => {
            setActiveSection(sec)
            if (sec === 'new-course') setEditingCourse(null)
          }}
          navigate={navigate}
        />

        <main className="main-content">
          {notice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {notice}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {(activeSection === 'new-course' || editingCourse) && (
            <TeacherCourseForm
              editingCourse={editingCourse}
              onSaveCourse={handleSaveCourse}
              onCancel={() => {
                setEditingCourse(null)
                setActiveSection('my-courses')
              }}
            />
          )}

          <TeacherCoursesTable
            courses={courses}
            loading={loadingCourses}
            selectedCourseId={selectedCourse?.id}
            onSelectLessons={handleSelectCourseLessons}
            onEditCourse={(course) => setEditingCourse(course)}
            onDeleteCourse={handleDeleteCourse}
          />

          <TeacherLessonEditor
            course={selectedCourse}
            lessons={lessons}
            loadingLessons={loadingLessons}
            editingLesson={editingLesson}
            lessonFiles={lessonFiles}
            onSelectLesson={handleSelectLesson}
            onNewLesson={() => {
              setEditingLesson(null)
              setLessonFiles([])
            }}
            onSaveLesson={handleSaveLesson}
            onDeleteLesson={handleDeleteLesson}
            onUploadFile={handleUploadFile}
            onDeleteFile={handleDeleteFile}
          />
        </main>
      </div>

      <Footer />
    </div>
  )
}