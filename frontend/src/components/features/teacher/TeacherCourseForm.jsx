import { useEffect, useState } from 'react'

const LEVELS = ['beginner', 'intermediate', 'advanced']

function TeacherCourseForm({ editingCourse, onSaveCourse, onCancel }) {
  const [title, setTitle] = useState('')
  const [level, setLevel] = useState('beginner')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (editingCourse) {
      setTitle(editingCourse.title || '')
      setLevel(editingCourse.level || 'beginner')
    } else {
      setTitle('')
      setLevel('beginner')
    }
  }, [editingCourse])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    setSubmitting(true)
    try {
      await onSaveCourse({ title: title.trim(), level }, editingCourse?.id || null)
      if (!editingCourse) {
        setTitle('')
        setLevel('beginner')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="activity-card">
      <div className="activity-heading">
        <h2>{editingCourse ? 'Edit course' : 'New course'}</h2>
        {onCancel && (
          <button type="button" className="text-button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          placeholder="Course title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          {LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
        >
          {submitting ? 'Saving...' : editingCourse ? 'Update course' : 'Create course'}
        </button>
      </form>
    </section>
  )
}

export default TeacherCourseForm