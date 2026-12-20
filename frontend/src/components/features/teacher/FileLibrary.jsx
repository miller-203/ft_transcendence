import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { fetchMyCourses, fetchCourseLessons } from '../../../api/teacherApi'
import FileAttachments from './FileAttachments'

export default function FileLibrary() {
  const { t, tError } = useLanguage()
  const [courses, setCourses] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [coursesError, setCoursesError] = useState('')
  const [coursesRevision, setCoursesRevision] = useState(0)
  const [courseId, setCourseId] = useState(null)

  const [lessons, setLessons] = useState([])
  const [lessonsLoading, setLessonsLoading] = useState(false)
  const [lessonsError, setLessonsError] = useState('')
  const [lessonsRevision, setLessonsRevision] = useState(0)
  const [lessonId, setLessonId] = useState(null)
  const [attachmentsBusy, setAttachmentsBusy] = useState(false)

  useEffect(() => {
    let isCancelled = false

    async function loadCourses() {
      try {
        const data = await fetchMyCourses()

        if (data.some(course =>
          !Number.isInteger(course?.id) || course.id <= 0 ||
          typeof course.title !== 'string'
        )) {
          throw new Error('Invalid courses response.')
        }

        if (!isCancelled) setCourses(data)
      } catch (err) {
        if (!isCancelled) setCoursesError(err.message || 'Could not load courses.')
      } finally {
        if (!isCancelled) setCoursesLoading(false)
      }
    }

    loadCourses()

    return () => {
      isCancelled = true
    }
  }, [coursesRevision])

  useEffect(() => {
    if (courseId === null) return

    let isCancelled = false

    async function loadLessons() {
      try {
        const data = await fetchCourseLessons(courseId)

        if (!Array.isArray(data) || data.some(lesson =>
          !Number.isInteger(lesson?.id) || lesson.id <= 0 ||
          lesson.courseId !== courseId || typeof lesson.title !== 'string'
        )) {
          throw new Error('Invalid lessons response.')
        }

        if (!isCancelled) setLessons(data)
      } catch (err) {
        if (!isCancelled) setLessonsError(err.message || 'Could not load lessons.')
      } finally {
        if (!isCancelled) setLessonsLoading(false)
      }
    }

    loadLessons()

    return () => {
      isCancelled = true
    }
  }, [courseId, lessonsRevision])

  function retryCourses() {
    setCoursesLoading(true)
    setCoursesError('')
    setCoursesRevision(value => value + 1)
  }

  function retryLessons() {
    setLessonsLoading(true)
    setLessonsError('')
    setLessonsRevision(value => value + 1)
  }

  function handleCourseChange(event) {
    if (attachmentsBusy) return

    const selected = courses.find(course => course.id === Number(event.target.value))
    const nextCourseId = selected?.id ?? null

    if (nextCourseId === courseId) return

    setCourseId(nextCourseId)
    setLessonId(null)
    setLessons([])
    setLessonsError('')
    setLessonsLoading(nextCourseId !== null)
  }

  function handleLessonChange(event) {
    if (attachmentsBusy) return

    const selected = lessons.find(lesson => lesson.id === Number(event.target.value))
    setLessonId(selected?.id ?? null)
  }

  return (
    <section className="teacher-form-card" aria-label={t('fileLibrary')}>
      {coursesLoading ? (
        <p className="teacher-lessons-message" role="status">{t('loadingMyCourses')}</p>
      ) : coursesError ? (
        <div>
          <p className="teacher-form-error" role="alert">{tError(coursesError, 'coursesError')}</p>
          <button type="button" className="teacher-retry-button" onClick={retryCourses}>
            {t('tryAgain')}
          </button>
        </div>
      ) : courses.length === 0 ? (
        <p className="teacher-lessons-message" role="status">
          {t('createCourseAndLesson')}
        </p>
      ) : (
        <div className="teacher-form-field">
          <label htmlFor="file-library-course">{t('course')}</label>
          <select
            id="file-library-course"
            value={courseId ?? ''}
            onChange={handleCourseChange}
            disabled={attachmentsBusy}
          >
            <option value="">{t('selectCourse')}</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
        </div>
      )}

      {courseId !== null && (
        lessonsLoading ? (
          <p className="teacher-lessons-message" role="status">{t('loadingLessons')}</p>
        ) : lessonsError ? (
          <div>
            <p className="teacher-form-error" role="alert">{tError(lessonsError, 'lessonsError')}</p>
            <button type="button" className="teacher-retry-button" onClick={retryLessons}>
              {t('tryAgain')}
            </button>
          </div>
        ) : lessons.length === 0 ? (
          <p className="teacher-lessons-message" role="status">
            {t('noLessons')}
          </p>
        ) : (
          <div className="teacher-form-field">
            <label htmlFor="file-library-lesson">{t('lesson')}</label>
            <select
              id="file-library-lesson"
              value={lessonId ?? ''}
              onChange={handleLessonChange}
              disabled={attachmentsBusy}
            >
              <option value="">{t('selectLesson')}</option>
              {lessons.map(lesson => (
                <option key={lesson.id} value={lesson.id}>{lesson.title}</option>
              ))}
            </select>
          </div>
        )
      )}

      {lessonId !== null && (
        <FileAttachments
          key={lessonId}
          lessonId={lessonId}
          onBusyChange={setAttachmentsBusy}
        />
      )}
    </section>
  )
}
