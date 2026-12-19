import { useState } from 'react'

const levels = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
]

export default function CourseForm({ course = null, onSave, onCancel }) {
  const isEditing = course !== null
  const [title, setTitle] = useState(course?.title ?? '')
  const [level, setLevel] = useState(course?.level ?? 'beginner')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const submitLabel = isEditing ? 'Save changes' : 'Create course'
  const savingLabel = isEditing ? 'Saving...' : 'Creating...'

  async function handleSubmit(event) {
    event.preventDefault()

    if (saving) return

    const cleanTitle = title.trim()

    if (!cleanTitle) {
      setError('Course title is required.')
      return
    }

    setError('')
    setSaving(true)

    try {
      await onSave({ title: cleanTitle, level })
    } catch (err) {
      setError(err.message || 'Could not save course.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      className="teacher-form-card"
      aria-label={isEditing ? "Edit course" : "New course"}
      aria-busy={saving}
      onSubmit={handleSubmit}
    >
      <div className="teacher-form-field">
        <label htmlFor="course-title">Course title</label>
        <input
          id="course-title"
          type="text"
          placeholder="Enter course title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          disabled={saving}
        />
      </div>

      <div className="teacher-form-field">
        <label htmlFor="course-level">Level</label>
        <select
          id="course-level"
          value={level}
          onChange={(event) => setLevel(event.target.value)}
          required
          disabled={saving}
        >
          {levels.map(item => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="teacher-form-error" role="alert">{error}</p>}

      <div className="teacher-form-actions">
        <button
          type="button"
          className="teacher-secondary-button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="teacher-primary-button"
          disabled={saving}
        >
          {saving ? savingLabel : submitLabel}
        </button>
      </div>
    </form>
  )
}
