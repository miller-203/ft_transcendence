import { useLanguage } from '../../../context/LanguageContext'
import { useState } from 'react'

const levels = [
  { value: 'beginner' },
  { value: 'intermediate' },
  { value: 'advanced' },
]

export default function CourseForm({ course = null, onSave, onCancel }) {
  const { t, tError } = useLanguage()
  const isEditing = course !== null
  const [title, setTitle] = useState(course?.title ?? '')
  const [level, setLevel] = useState(course?.level ?? 'beginner')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const submitLabel = isEditing ? t('saveChanges') : t('createCourse')
  const savingLabel = isEditing ? t('saving') : t('creating')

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
      aria-label={isEditing ? t('editCourse') : t('newCourse')}
      aria-busy={saving}
      onSubmit={handleSubmit}
    >
      <div className="teacher-form-field">
        <label htmlFor="course-title">{t('courseTitle')}</label>
        <input
          id="course-title"
          type="text"
          placeholder={t('enterCourseTitle')}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          disabled={saving}
        />
      </div>

      <div className="teacher-form-field">
        <label htmlFor="course-level">{t('level')}</label>
        <select
          id="course-level"
          value={level}
          onChange={(event) => setLevel(event.target.value)}
          required
          disabled={saving}
        >
          {levels.map(item => (
            <option key={item.value} value={item.value}>
              {t(item.value)}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="teacher-form-error" role="alert">{tError(error, 'saveCourseError')}</p>}

      <div className="teacher-form-actions">
        <button
          type="button"
          className="teacher-secondary-button"
          onClick={onCancel}
          disabled={saving}
        >
          {t('cancel')}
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
