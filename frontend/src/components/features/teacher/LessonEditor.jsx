import { useState } from 'react'

export default function LessonEditor({
  course,
  lesson = null,
  onSave,
  onCancel
}) {

    const [title, setTitle] = useState(lesson?.title ?? '')
    const [content, setContent] = useState(lesson?.content ?? '')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isEditing = lesson !== null

  async function handleSubmit(e) {

    e.preventDefault()

    if (loading) return

    setError('')

    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.')
      return
    }

    setLoading(true)

    try {

      await onSave({
        title: title.trim(),
        content: content
      })

    } catch (err) {

      setError(err.message || 'Could not save lesson.')

    } finally {

      setLoading(false)

    }
  }

  return (
    <form
      className="teacher-course-form"
      onSubmit={handleSubmit}
    >

      <div>
        <h2>
            {isEditing ? 'Edit lesson' : 'New lesson'}
        </h2>
        <p>{course.title}</p>
      </div>

      <div className="teacher-form-field">

        <label htmlFor="lesson-title">
          Lesson title
        </label>

        <input
          id="lesson-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter lesson title"
          disabled={loading}
          required
        />

      </div>

      <div className="teacher-form-field">

        <label htmlFor="lesson-content">
          Lesson content
        </label>

        <textarea
          id="lesson-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your lesson content here..."
          rows={12}
          disabled={loading}
          required
        />

      </div>

      {error && (
        <p role="alert" className="teacher-form-error">
          {error}
        </p>
      )}

      <div className="teacher-form-actions">

        <button
          type="button"
          className="teacher-cancel-button"
          disabled={loading}
          onClick={onCancel}
        >
          Cancel
        </button>

        <button
          type="submit"
          className="teacher-primary-button"
          disabled={loading}
        >
          {loading
              ? 'Saving...'
              : isEditing
                ? 'Save changes'
                : 'Create lesson'}
        </button>

      </div>

    </form>
  )
}

