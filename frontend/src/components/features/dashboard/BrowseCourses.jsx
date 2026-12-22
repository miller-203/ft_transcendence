import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { fetchPublicCourses } from '../../../api/learningApi'

function CourseCard({ course, onInspectLessons }) {
  const { t } = useLanguage()
  const teacherName = course.teacher
    ? `${course.teacher.firstName} ${course.teacher.lastName}`.trim() || course.teacher.username
    : t('unknownInstructor')
  return (
    <article className="course-card">
      <div className="course-cover bg-indigo-50">
        <span>{t(course.level || 'allLevels')}</span>
      </div>

      <div className="course-info">
        <h3>{course.title}</h3>
        <p>{t('by')} {teacherName}</p>

        <div className="course-meta">
          <span>{t('courseId')}: {course.id}</span>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onInspectLessons(course)}
            className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            {t('viewLessons')}
          </button>
        </div>
      </div>
    </article>
  )
}

function BrowseCourses({ onSelectCourse }) {
  const { t, tError } = useLanguage()
  const [courses, setCourses] = useState([])
  const [selectedLevel, setSelectedLevel] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    fetchPublicCourses({ signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setCourses(data)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message || 'Failed to load courses.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const filteredCourses = selectedLevel === 'All'
    ? courses
    : courses.filter((course) => course.level === selectedLevel)
  const pageSize = 6
  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize))
  const pageCourses = filteredCourses.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  function handleLevelChange(event) {
    setSelectedLevel(event.target.value)
    setCurrentPage(1)
  }

  return (
    <section className="browse-section">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2>{t('browseCourses')}</h2>
          <p className="text-xs text-slate-500">
            {t('exploreCourses')}
          </p>
        </div>

        <div className="course-filters">
          <div className="filter-field">
            <label htmlFor="course-level">
              {t('filterByLevel')}
            </label>

            <select
              id="course-level"
              value={selectedLevel}
              onChange={handleLevelChange}
            >
              <option value="All">{t('allLevels')}</option>
              <option value="beginner">{t('beginner')}</option>
              <option value="intermediate">{t('intermediate')}</option>
              <option value="advanced">{t('advanced')}</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">
          {t('loadingCourses')}
        </p>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {tError(error, 'coursesError')}
        </div>
      ) : pageCourses.length === 0 ? (
        <p className="text-sm text-slate-500">
          {t('noCourses')}
        </p>
      ) : (
        <>
          <div className="course-grid">
            {pageCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onInspectLessons={onSelectCourse}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((page) => page - 1)}
              >
                {t('previous')}
              </button>

              <button type="button" className="current-page" dir="ltr">
                {currentPage} / {totalPages}
              </button>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
              >
                {t('next')}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default BrowseCourses
