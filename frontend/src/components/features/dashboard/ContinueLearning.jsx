import { useEffect, useState } from 'react'
import { fetchCourseProgress, updateCourseProgress } from '../../../api/learningApi'

const STORAGE_KEY = 'learnhub_tracked_courses'

function readSavedIds() {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0) : []
  } catch {
    return []
  }
}

function ResumeCard({ item, onUpdateProgress }) {
  const progressValue = Math.max(0, Math.min(100, Number(item.progress) || 0))
  const courseTitle = item.course?.title || `Course #${item.courseId}`
  const courseLevel = item.course?.level

  return (
    <article className="resume-card">
      <div className="resume-cover bg-indigo-50">
        <span>{courseLevel || 'Course'}</span>
      </div>

      <div className="resume-info">
        <h3>{courseTitle}</h3>
        <p>Course ID: {item.courseId}</p>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressValue}%` }} />
        </div>
        <span className="progress-label">{progressValue}% completed</span>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {[25, 50, 75, 100].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => onUpdateProgress(item.courseId, val)}
              className="rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {val}%
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}

function ContinueLearning({ externalCourseIds = [] }) {
  const [trackedIds, setTrackedIds] = useState(readSavedIds)
  const [courseIdInput, setCourseIdInput] = useState('')
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (externalCourseIds.length > 0) {
      setTrackedIds((prev) => Array.from(new Set([...prev, ...externalCourseIds])))
    }
  }, [externalCourseIds])

  useEffect(() => {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(trackedIds))
  }, [trackedIds])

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
            const payload = await fetchCourseProgress(id)
            const record = payload.progress || payload.data || payload
            return {
              id: record.id ?? `${id}`,
              courseId: record.courseId ?? Number(id),
              progress: record.progress ?? 0,
              course: record.course || null,
            }
          })
        )

        if (!isCancelled) setRecords(results)
      } catch (err) {
        if (!isCancelled) {
          setRecords([])
          setError(err.message || 'Failed to load learning progress.')
        }
      } finally {
        if (!isCancelled) setLoading(false)
      }
    }

    loadProgressList()
    return () => {
      isCancelled = true
    }
  }, [trackedIds])

  function handleAddCourseId(event) {
    event.preventDefault()
    const numericId = Number(courseIdInput.trim())
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setError('Please enter a valid positive numeric Course ID.')
      return
    }
    setError('')
    setTrackedIds((prev) => (prev.includes(numericId) ? prev : [...prev, numericId]))
    setCourseIdInput('')
  }

  async function handleProgressUpdate(courseId, nextProgress) {
    setError('')
    try {
      const updated = await updateCourseProgress(courseId, nextProgress)
      const val = typeof updated.progress === 'number' ? updated.progress : nextProgress
      setRecords((prev) =>
        prev.map((item) => (item.courseId === courseId ? { ...item, progress: val } : item))
      )
    } catch (err) {
      setError(err.message || 'Failed to update progress.')
    }
  }

  return (
    <section className="continue-section">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2>Continue learning</h2>
          <p className="text-xs text-slate-500">Synced with /api/courses/:id/progress</p>
        </div>

        <form onSubmit={handleAddCourseId} className="flex gap-2">
          <input
            type="number"
            min="1"
            value={courseIdInput}
            onChange={(e) => setCourseIdInput(e.target.value)}
            placeholder="Course ID"
            className="w-32 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            Track
          </button>
        </form>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading learning progress...</p>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          No course progress tracked yet. Click “Start course” on a course below or enter its numeric ID.
        </div>
      ) : (
        <div className="resume-grid">
          {records.map((item) => (
            <ResumeCard
              key={item.id}
              item={item}
              onUpdateProgress={handleProgressUpdate}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default ContinueLearning