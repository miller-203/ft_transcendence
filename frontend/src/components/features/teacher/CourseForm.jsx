import { useState } from 'react'

export default function CourseForm({
  course = null,
  onSave,
  onCancel
}) {

    const [title, setTitle] = useState(course?.title ?? '')
    const [level, setLevel] = useState(course?.level ?? 'beginner')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const isEditing = course !== null

    async function handleSubmit(e) {

        e.preventDefault()

        if (loading) return

        setError('')

        if (!title.trim()) {
            setError('Course title is required.')
        return
    }

    setLoading(true)

    try {

      await onSave({
        title: title.trim(),
        level: level
      })

    } catch (err) {

      setError(err.message || 'Could not create course.')

    } finally {

      setLoading(false)

    }
  }

  return (
    <form
      className="teacher-course-form"
      onSubmit={handleSubmit}
    >

      <div className="teacher-form-field">

        <label htmlFor="course-title">
          Course title
        </label>

        <input
          id="course-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter course title"
          required
          disabled={loading}
        />

      </div>

      <div className="teacher-form-field">

        <label htmlFor="course-level">
          Level
        </label>

        <select
          id="course-level"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          disabled={loading}
        >

          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>

        </select>

      </div>

      {error && (
        <p className="teacher-form-error" role="alert">
          {error}
        </p>
      )}

        <div className="teacher-form-actions">

          {onCancel && (
            <button
              type="button"
              className="teacher-cancel-button"
              disabled={loading}
              onClick={onCancel}
            >
              Cancel
            </button>
          )}
        
          <button
            className="teacher-primary-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Saving...'
              : isEditing
                ? 'Save changes'
                : 'Create course'}
          </button>
            
        </div>

    </form>
  )
}