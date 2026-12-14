import { useEffect, useState } from 'react'
import { apiRequest } from '../../../api/client'

function ResumeCard({ item }) {
  const progressValue = Math.max(0, Math.min(100, Number(item.progress) || 0))
  const courseTitle = item.course?.title || `Course #${item.courseId}`
  const courseLevel = item.course?.level

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-violet-700">
            Continue learning
          </span>
          {courseLevel && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {courseLevel}
            </span>
          )}
        </div>

        <h3 className="text-base font-bold text-slate-900">{courseTitle}</h3>
        <p className="mt-1 text-xs text-slate-500">Course ID: {item.courseId}</p>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>Learning progress</span>
          <span>{progressValue}%</span>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-violet-700 transition-all"
            style={{ width: `${progressValue}%` }}
          />
        </div>
      </div>
    </article>
  )
}

function ContinueLearning({ courseIds = [] }) {
  const [trackedIds, setTrackedIds] = useState(() =>
    Array.isArray(courseIds) ? courseIds : []
  )
  const [courseIdInput, setCourseIdInput] = useState('')
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (Array.isArray(courseIds) && courseIds.length > 0) {
      setTrackedIds(courseIds)
    }
  }, [courseIds])

  useEffect(() => {
    let isCancelled = false

    async function loadProgressList() {
      if (!trackedIds.length) {
        setRecords([])
        setError('')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const results = await Promise.all(
          trackedIds.map(async (id) => {
            const payload = await apiRequest(`/api/courses/${id}/progress`)
            const record = payload.progress || payload.data || payload
            return {
              id: record.id ?? `${id}`,
              courseId: record.courseId ?? Number(id),
              progress: record.progress ?? 0,
              course: record.course || null,
            }
          })
        )

        if (isCancelled) return
        setRecords(results)
      } catch (err) {
        if (isCancelled) return
        setRecords([])
        setError(err.message || 'Failed to load learning progress.')
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    loadProgressList()

    return () => {
      isCancelled = true
    }
  }, [trackedIds])

  function handleAddCourseId(event) {
    event.preventDefault()
    const trimmed = courseIdInput.trim()
    if (!trimmed) return

    const numericId = Number(trimmed)
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setError('Please enter a valid positive numeric Course ID.')
      return
    }

    setError('')
    setTrackedIds((prev) => (prev.includes(numericId) ? prev : [...prev, numericId]))
    setCourseIdInput('')
  }

  return (
    <section className="mx-auto mt-10 max-w-5xl">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Continue Learning</h2>
          <p className="mt-1 text-sm text-slate-500">
            Fetches real student progress from <code className="text-xs">/api/courses/:id/progress</code>.
          </p>
        </div>

        <form onSubmit={handleAddCourseId} className="flex gap-2">
          <input
            type="number"
            min="1"
            value={courseIdInput}
            onChange={(event) => setCourseIdInput(event.target.value)}
            placeholder="Course ID (e.g. 1)"
            className="w-40 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-violet-600 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800"
          >
            Load progress
          </button>
        </form>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading learning progress...
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
          {error}
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          <p className="font-semibold text-slate-800">No course progress loaded yet.</p>
          <p className="mt-1 text-slate-500">
            Enter a numeric Course ID above to check your real progress in the database. Note: the backend currently exposes per-course progress (<code className="text-xs">/api/courses/:id/progress</code>) rather than a single endpoint listing all student courses at once.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {records.map((item) => (
            <ResumeCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  )
}

export default ContinueLearning