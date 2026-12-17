
import { useEffect, useState } from 'react'
import { fetchPublicCourses, startCourseProgress } from '../../../api/learningApi'

function CourseCard({ course, onStartCourse, onInspectLessons }) {
  const teacherName = course.teacher?.username || 'Unknown instructor'
  const lessonsCount =
    typeof course.lessonsCount === 'number'
      ? course.lessonsCount
      : Array.isArray(course.lessons)
        ? course.lessons.length
        : 0

  return (
    <article className="course-card">
      <div className="course-cover bg-indigo-50">
        <span>{course.level || 'All levels'}</span>
      </div>

      <div className="course-info">
        <h3>{course.title}</h3>
        <p>By {teacherName}</p>

        <div className="course-meta">
          <span>
            {lessonsCount} {lessonsCount === 1 ? 'lesson' : 'lessons'}
          </span>
          <span>ID: {course.id}</span>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => onStartCourse(course.id)}
            className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            Start course
          </button>

          <button
            type="button"
            onClick={() => onInspectLessons(course)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            View lessons
          </button>
        </div>
      </div>
    </article>
  )
}

function BrowseCourses({ onCourseStarted, onSelectCourse }) {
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

  async function handleStart(courseId) {
    try {
      await startCourseProgress(courseId)

      if (onCourseStarted) {
        onCourseStarted(Number(courseId))
      }
    } catch (err) {
      if (err.status === 409 && onCourseStarted) {
        onCourseStarted(Number(courseId))
      } else {
        setError(err.message || 'Could not enroll in this course.')
      }
    }
  }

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
                onStartCourse={handleStart}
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


// import { useEffect, useState } from 'react'
// import { fetchPublicCourses, startCourseProgress } from '../../../api/learningApi'

// function CourseCard({ course, onStartCourse, onInspectLessons }) {
//   const teacherName = course.teacher?.username || 'Unknown instructor'
//   const lessonsCount = typeof course.lessonsCount === 'number' ? course.lessonsCount : 0

//   return (
//     <article className="course-card">
//       <div className="course-cover bg-indigo-50">
//         <span>{course.level || 'All levels'}</span>
//       </div>

//       <div className="course-info">
//         <h3>{course.title}</h3>
//         <p>By {teacherName}</p>

//         <div className="course-meta">
//           <span>
//             {lessonsCount} {lessonsCount === 1 ? 'lesson' : 'lessons'}
//           </span>
//           <span>ID: {course.id}</span>
//         </div>

//         <div className="mt-3 flex gap-2">
//           <button
//             type="button"
//             onClick={() => onStartCourse(course.id)}
//             className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800"
//           >
//             Start course
//           </button>
//           <button
//             type="button"
//             onClick={() => onInspectLessons(course)}
//             className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//           >
//             View lessons
//           </button>
//         </div>
//       </div>
//     </article>
//   )
// }

// function BrowseCourses({ onCourseStarted, onSelectCourse }) {
//   const [courses, setCourses] = useState([])
//   const [searchInput, setSearchInput] = useState('')
//   const [searchQuery, setSearchQuery] = useState('')
//   const [selectedLevel, setSelectedLevel] = useState('All')
//   const [currentPage, setCurrentPage] = useState(1)
//   const [totalPages, setTotalPages] = useState(1)
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')

//   useEffect(() => {
//     let isCancelled = false

//     async function loadCourses() {
//       setLoading(true)
//       setError('')

//       try {
//         const data = await fetchPublicCourses({
//           page: currentPage,
//           limit: 6,
//           level: selectedLevel,
//           search: searchQuery,
//         })

//         if (isCancelled) return
//         setCourses(Array.isArray(data.courses) ? data.courses : [])
//         setTotalPages(data.pagination?.totalPages || 1)
//       } catch (err) {
//         if (isCancelled) return
//         setCourses([])
//         setTotalPages(1)
//         setError(err.message || 'Failed to load courses.')
//       } finally {
//         if (!isCancelled) setLoading(false)
//       }
//     }

//     loadCourses()
//     return () => {
//       isCancelled = true
//     }
//   }, [currentPage, selectedLevel, searchQuery])

//   async function handleStart(courseId) {
//     try {
//       await startCourseProgress(courseId)
//       if (onCourseStarted) onCourseStarted(Number(courseId))
//     } catch (err) {
//       if (err.status === 409 && onCourseStarted) {
//         onCourseStarted(Number(courseId))
//       } else {
//         setError(err.message || 'Could not enroll in this course.')
//       }
//     }
//   }

//   return (
//     <section className="browse-section">
//       <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <h2>Browse courses</h2>
//           <p className="text-xs text-slate-500">Explore available courses from the LearnHub catalog.</p>
//         </div>

//         <div className="course-filters">
//           <form
//             onSubmit={(e) => {
//               e.preventDefault()
//               setCurrentPage(1)
//               setSearchQuery(searchInput)
//             }}
//             className="flex gap-2"
//           >
//             <input
//               type="text"
//               value={searchInput}
//               onChange={(e) => setSearchInput(e.target.value)}
//               placeholder="Search by title..."
//               className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
//             />
//             <button
//               type="submit"
//               className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
//             >
//               Search
//             </button>
//           </form>

//           <div className="filter-field">
//             <select
//               value={selectedLevel}
//               onChange={(e) => {
//                 setSelectedLevel(e.target.value)
//                 setCurrentPage(1)
//               }}
//               aria-label="Filter by level"
//             >
//               <option value="All">All levels</option>
//               <option value="beginner">beginner</option>
//               <option value="intermediate">intermediate</option>
//               <option value="advanced">advanced</option>
//             </select>
//           </div>
//         </div>
//       </div>

//       {loading ? (
//         <p className="text-sm text-slate-500">Loading courses...</p>
//       ) : error ? (
//         <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
//           {error}
//         </div>
//       ) : courses.length === 0 ? (
//         <p className="text-sm text-slate-500">No courses found for your current filters.</p>
//       ) : (
//         <>
//           <div className="course-grid">
//             {courses.map((course) => (
//               <CourseCard
//                 key={course.id}
//                 course={course}
//                 onStartCourse={handleStart}
//                 onInspectLessons={onSelectCourse}
//               />
//             ))}
//           </div>

//           {totalPages > 1 && (
//             <div className="pagination">
//               <button
//                 type="button"
//                 disabled={currentPage <= 1}
//                 onClick={() => setCurrentPage((p) => p - 1)}
//               >
//                 Previous
//               </button>
//               <button type="button" className="current-page">
//                 {currentPage} / {totalPages}
//               </button>
//               <button
//                 type="button"
//                 disabled={currentPage >= totalPages}
//                 onClick={() => setCurrentPage((p) => p + 1)}
//               >
//                 Next
//               </button>
//             </div>
//           )}
//         </>
//       )}
//     </section>
//   )
// }

// export default BrowseCourses