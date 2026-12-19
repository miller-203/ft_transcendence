import { useEffect, useState } from 'react'
import { fetchPublicCourses } from '../../../api/learningApi'

function CourseCard({ course, onInspectLessons }) {
  const teacherName = course.teacher?.username || 'Unknown instructor'
  return (
    <article className="course-card">
      <div className="course-cover bg-indigo-50">
        <span>{course.level || 'All levels'}</span>
      </div>

      <div className="course-info">
        <h3>{course.title}</h3>
        <p>By {teacherName}</p>

        <div className="course-meta">
          <span>ID: {course.id}</span>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onInspectLessons(course)}
            className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            View lessons
          </button>
        </div>
      </div>
    </article>
  )
}

function BrowseCourses({ onSelectCourse, navigate }) {
  const [courses, setCourses] = useState([])
  const [selectedLevel, setSelectedLevel] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCancelled = false

    async function loadCourses() {
      setLoading(true)
      setError('')

      try {
        const data = await fetchPublicCourses({
          page: currentPage,
          limit: 6,
          level: selectedLevel,
        })

        if (isCancelled) return

        setCourses(Array.isArray(data.courses) ? data.courses : [])
        setTotalPages(data.pagination?.totalPages || 1)
      } catch (err) {
        if (isCancelled) return

        setCourses([])
        setTotalPages(1)
        setError(err.message || 'Failed to load courses.')
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    loadCourses()

    return () => {
      isCancelled = true
    }
  }, [currentPage, selectedLevel])

  function handleLevelChange(event) {
    setSelectedLevel(event.target.value)
    setCurrentPage(1)
  }

  return (
    <section className="browse-section">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2>Browse courses</h2>
          <p className="text-xs text-slate-500">
            Explore all public courses from LearnHub.
          </p>
        </div>

        <div className="course-filters">
          <div className="filter-field">
            <label htmlFor="course-level">
              Filter by level
            </label>

            <select
              id="course-level"
              value={selectedLevel}
              onChange={handleLevelChange}
            >
              <option value="All">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">
          Loading courses...
        </p>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
          <a
            href="/public-api"
            onClick={(e) => {
              e.preventDefault()
              navigate('/public-api')
            }}
            className="mt-2 block font-semibold underline"
          >
            Manage dashboard API key
          </a>
        </div>
      ) : courses.length === 0 ? (
        <p className="text-sm text-slate-500">
          No courses found for this level.
        </p>
      ) : (
        <>
          <div className="course-grid">
            {courses.map((course) => (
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
                Previous
              </button>

              <button type="button" className="current-page">
                {currentPage} / {totalPages}
              </button>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default BrowseCourses
