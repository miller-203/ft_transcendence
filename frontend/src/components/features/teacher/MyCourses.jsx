import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { fetchMyCoursesWithLessonCounts } from '../../../api/teacherApi'

export default function MyCourses({ onEdit, onDelete, onSelect, selectedCourseId }) {
  const { t, tError } = useLanguage()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let isCancelled = false

    async function loadCourses() {
      try {
        const data = await fetchMyCoursesWithLessonCounts()
        if (!isCancelled) setCourses(data)
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Could not load courses.')
        }
      } finally {
        if (!isCancelled) setLoading(false)
      }
    }

    loadCourses()
    return () => {
      isCancelled = true
    }
  }, [retryCount])

  function retry() {
    setLoading(true)
    setError('')
    setRetryCount(count => count + 1)
  }

  if (loading) {
    return (
      <section className="teacher-courses-card teacher-courses-message" aria-label={t('myCourses')} role="status">
        {t('loadingMyCourses')}
      </section>
    )
  }

  if (error) {
    return (
      <section className="teacher-courses-card teacher-courses-message teacher-courses-error" aria-label={t('myCourses')}>
        <p role="alert">{tError(error, 'coursesError')}</p>
        <button type="button" className="teacher-retry-button" onClick={retry}>
          {t('tryAgain')}
        </button>
      </section>
    )
  }

  if (courses.length === 0) {
    return (
      <section className="teacher-courses-card teacher-courses-message" aria-label={t('myCourses')} role="status">
        {t('noMyCourses')}
      </section>
    )
  }

  const hasMissingCounts = courses.some(course => course.lessonCount === null)

  return (
    <section className="teacher-courses-card" aria-label={t('myCourses')}>
      <div className="teacher-table-scroll">
        <table className="teacher-courses-table">
          <thead>
            <tr>
              <th scope="col">{t('course')}</th>
              <th scope="col">{t('lessons')}</th>
              <th scope="col" className="teacher-course-actions">{t('actions')}</th>
            </tr>
          </thead>

          <tbody>
            {courses.map(course => (
              <tr key={course.id}>
                <td>
                  <button
                    type="button"
                    className="teacher-course-title teacher-course-link"
                    aria-pressed={selectedCourseId === course.id}
                    onClick={() => onSelect(course)}
                  >
                    {course.title}
                  </button>
                  <div className="teacher-course-level">{t(course.level || 'allLevels')}</div>
                </td>
                <td>{course.lessonCount ?? '—'}</td>
                <td className="teacher-course-actions">
                  <button
                    type="button"
                    className="teacher-course-action"
                    aria-label={t('editItem', { title: course.title })}
                    disabled={!onEdit}
                    onClick={() => onEdit?.(course)}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    className="teacher-course-action teacher-course-delete"
                    aria-label={t('deleteItem', { title: course.title })}
                    disabled={!onDelete}
                    onClick={() => onDelete?.(course)}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hasMissingCounts && (
        <div className="teacher-count-warning" role="status">
          {t('missingLessonCounts')}
          <button type="button" className="teacher-retry-button" onClick={retry}>
            {t('tryAgain')}
          </button>
        </div>
      )}
    </section>
  )
}
