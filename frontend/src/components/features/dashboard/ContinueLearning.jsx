
import { useEffect, useState } from 'react'
import { fetchMyProgress } from '../../../api/learningApi'



function ContinueLearning({
  progressVersion,
  onSelectCourse
}) {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

    useEffect(() => {
        let cancelled = false

        async function loadProgress() {
            setLoading(true)
            setError('')
            try {
                const data = await fetchMyProgress()

                if (!cancelled)
                    setRecords(data)
            }
            catch (err) {
                if (!cancelled)
                    setError(err.message)
            }
            finally {
                if (!cancelled)
                setLoading(false)
            }
        }

        loadProgress()

        return () => {
          cancelled = true
        }
    }, [progressVersion])

  return (
    <section className="mb-8">

      <h2 className="mb-4 text-xl font-bold">
        Continue learning
      </h2>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : records.length === 0 ? (
        <p className="text-sm text-slate-500">
          You haven't started any courses yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {records.map(item => (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 p-4"
            >
              <h3 className="font-bold">
                {item.course.title}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {item.course.level}
              </p>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-violet-100">
                <div
                  className="h-full rounded-full bg-violet-600"
                  style={{ width: `${item.progress}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500">
                {item.progress}% completed
              </p>

                <button
                    type="button"
                    onClick={() => onSelectCourse(item.course)}
                    className="mt-4 w-full rounded-lg bg-violet-700
                                px-4 py-2 text-sm font-semibold text-white
                                hover:bg-violet-800"
                >
                    Resume course
                </button>
            </article>
          ))}
        </div>
      )}

    </section>
  )
}

export default ContinueLearning
