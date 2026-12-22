import { useLanguage } from '../../../context/LanguageContext'
import { useState } from 'react'
import SelectField from '../../ui/SelectField'
import TextField from '../../ui/TextField'
import { Button, Card } from '../../ui'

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
    <Card as="form" padding="comfortable"
      className="teacher-form-card"
      aria-label={isEditing ? t('editCourse') : t('newCourse')}
      aria-busy={saving}
      onSubmit={handleSubmit}
    >
      <TextField
        id="course-title"
        label={t('courseTitle')}
        wrapperClassName="teacher-form-field"
        type="text"
        placeholder={t('enterCourseTitle')}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        required
        disabled={saving}
      />

      <SelectField
        id="course-level"
        label={t('level')}
        wrapperClassName="teacher-form-field"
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
      </SelectField>

      {error && <p className="teacher-form-error" role="alert">{tError(error, 'saveCourseError')}</p>}

      <div className="teacher-form-actions">
        <Button
          variant="secondary"
          type="button"
          className="teacher-secondary-button"
          onClick={onCancel}
          disabled={saving}
        >
          {t('cancel')}
        </Button>
        <Button
          type="submit"
          className="teacher-primary-button"
          disabled={saving}
        >
          {saving ? savingLabel : submitLabel}
        </Button>
      </div>
    </Card>
  )
}
