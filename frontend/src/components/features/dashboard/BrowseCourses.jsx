import { useEffect, useState } from 'react'
import { apiRequest } from '../../../api/client'
import { PUBLIC_API_KEY } from '../../../config/env'

function CourseCard({ course }) {
  const teacherName = course.teacher?.username || 'Unknown instructor'
  const lessonsCount = typeof course.lessonsCount === 'number' ? course.lessonsCount : 0

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-violet-200 hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700">
            {course.level || 'All levels'}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {lessonsCount} {lessonsCount === 1 ? 'lesson' : 'lessons'}
          </span>
        </div>
        <h3 className="text-base font-bold text-slate-900">{course.title}</h3>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>By {teacherName}</span>
        <span className="font-semibold text-violet-700">Course ID: {course.id.slice(0, 8)}</span>
      </div>
    </article>
  )
}

function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Previous
      </button>

      {pages.map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          onClick={() => onPageChange(pageNumber)}
          className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
            pageNumber === currentPage
              ? 'bg-violet-700 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Next
      </button>
    </div>
  )
}

function BrowseCourses() {
  const [courses, setCourses] = useState([])
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLevel, setSelectedLevel] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCancelled = false

    async function loadCourses() {
      if (!PUBLIC_API_KEY) {
        setCourses([])
        setTotalPages(1)
        setError(
          'Missing VITE_PUBLIC_API_KEY in frontend/.env. Generate an API key on /public-api or ask the backend team to expose a student session endpoint for listing courses.'
        )
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      const params = new URLSearchParams({
        page: String(currentPage),
        limit: '6',
      })

      if (selectedLevel !== 'All') {
        params.set('level', selectedLevel)
      }
      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim())
      }

      try {
        const data = await apiRequest(`/api/public/courses?${params.toString()}`, {
          headers: {
            'x-api-key': PUBLIC_API_KEY,
          },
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
  }, [currentPage, selectedLevel, searchQuery])

  function handleSearchSubmit(event) {
    event.preventDefault()
    setCurrentPage(1)
    setSearchQuery(searchInput)
  }

  function handleLevelChange(event) {
    setSelectedLevel(event.target.value)
    setCurrentPage(1)
  }

  return (
    <section className="mx-auto mt-10 max-w-5xl pb-12">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Browse Courses</h2>
          <p className="mt-1 text-sm text-slate-500">Explore available courses from the LearnHub catalog.</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by title..."
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800"
            >
              Search
            </button>
          </form>

          <select
            value={selectedLevel}
            onChange={handleLevelChange}
            aria-label="Filter by level"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-violet-600 focus:outline-none"
          >
            <option value="All">All levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading courses...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          No courses found in the database for your current filters.
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </section>
  )
}

export default BrowseCourses