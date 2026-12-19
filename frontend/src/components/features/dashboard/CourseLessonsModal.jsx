import { useEffect, useState } from 'react'
import { fetchCourseLessons } from '../../../api/learningApi'

function CourseLessonsModal({ course, onClose }) {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!course) return
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await fetchCourseLessons(course.id, { signal: controller.signal })
        if (!controller.signal.aborted) {
          setLessons(data)
        }
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message || 'Could not load lessons.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => {
      controller.abort()
    }
  }, [course])

  if (!course) return null

  return (
    <section className="activity-card">
      <div className="activity-heading">
        <h2>Lessons — {course.title}</h2>
        <button type="button" className="text-button" onClick={onClose}>
          Close
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500">Loading lessons...</p>
      ) : error ? (
        <p className="text-xs text-rose-700">{error}</p>
      ) : lessons.length === 0 ? (
        <p className="text-xs text-slate-500">No lessons available for this course yet.</p>
      ) : (
        <ul className="space-y-3">
          {lessons.map((lesson) => (
            <li key={lesson.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
              <strong className="block text-sm text-slate-900">{lesson.title}</strong>
              <p className="mt-1 whitespace-pre-line text-xs text-slate-600">{lesson.content}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default CourseLessonsModal