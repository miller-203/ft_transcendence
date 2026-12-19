import { useEffect, useState } from 'react'
import { fetchMyCourses } from '../../../api/teacherApi'

export default function MyCourses({ onEdit, onDelete, onSelect, selectedCourseId }) {

  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    const controller = new AbortController()

    async function loadCourses() {

      try {
        const data = await fetchMyCourses(controller.signal)

        if (!controller.signal.aborted) {
          setCourses(data)
        }

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(err.message)
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      }
    }

    loadCourses()

    return () => controller.abort()

  }, [])

  if (loading) {
    return <p role="status">Loading your courses...</p>
  }

  if (error) {
    return <p role="alert">{error}</p>
  }

  if (courses.length === 0) {
    return <p>You have no courses yet.</p>
  }

  return (
    <section className="teacher-courses">

      {courses.map((course) => (

        <article key={course.id} className="teacher-course-card">

            <h2>

                <button
                  type="button"
                  className="teacher-course-link"
                  aria-pressed={selectedCourseId === course.id}
                  onClick={() => onSelect(course)}
                >
                  {course.title}
                </button>

            </h2>

            <p>{course.level}</p>

            <button
                type="button"
                className="teacher-edit-button"
                onClick={() => onEdit(course)}
            >
                Edit
            </button>

            <button
                type="button"
                className="teacher-delete-button"
                onClick={() => onDelete(course)}
            >
                Delete
            </button>

        </article>

      ))}

    </section>
  )
}