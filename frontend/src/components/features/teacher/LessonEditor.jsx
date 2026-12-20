import { useLanguage } from '../../../context/LanguageContext'
import { useState } from 'react'
import FileAttachments from './FileAttachments'

export default function LessonEditor({ course, lesson = null, onSave, onCancel }) {
  const { t, tError } = useLanguage()
  const isEditing = lesson !== null
  const heading = isEditing ? t('editLesson') : t('newLesson')
  const [title, setTitle] = useState(lesson?.title ?? '')
  const [content, setContent] = useState(lesson?.content ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [attachmentsBusy, setAttachmentsBusy] = useState(false)
  const busy = saving || attachmentsBusy

  async function handleSubmit(event) {
    event.preventDefault()

    if (busy) return

    const cleanTitle = title.trim()

    if (!cleanTitle || !content.trim()) {
      setError('Lesson title and content are required.')
      return
    }

    setError('')
    setSaving(true)

    try {
      await onSave({ title: cleanTitle, content })
    } catch (err) {
      setError(err.message || 'Could not save lesson.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      className="teacher-form-card"
      aria-label={heading}
      aria-busy={busy}
      onSubmit={handleSubmit}
    >
      <h2 className="teacher-lessons-heading">{heading}</h2>

      <div className="teacher-form-field">
        <label htmlFor="lesson-title">{t('lessonTitle')}</label>
        <input
          id="lesson-title"
          type="text"
          placeholder={t('enterLessonTitle')}
          value={title}
          onChange={event => setTitle(event.target.value)}
          required
          disabled={busy}
        />
      </div>

      <div className="teacher-form-field">
        <label htmlFor="lesson-course">{t('course')}</label>
        <input id="lesson-course" value={course.title} readOnly />
      </div>

      <div className="teacher-form-field">
        <label htmlFor="lesson-content">{t('lessonContent')}</label>
        <textarea
          id="lesson-content"
          placeholder={t('writeLesson')}
          rows={6}
          value={content}
          onChange={event => setContent(event.target.value)}
          required
          disabled={busy}
        />
      </div>

      {isEditing ? (
        <FileAttachments
          lessonId={lesson.id}
          disabled={saving}
          onBusyChange={setAttachmentsBusy}
        />
      ) : (
        <p className="teacher-lessons-message">
          {t('saveLessonFirst')}
        </p>
      )}

      {error && <p className="teacher-form-error" role="alert">{tError(error, 'saveLessonError')}</p>}

      <div className="teacher-form-actions">
        <button
          type="button"
          className="teacher-secondary-button"
          onClick={onCancel}
          disabled={busy}
        >
          {t('cancel')}
        </button>
        <button
          type="submit"
          className="teacher-primary-button"
          disabled={busy}
        >
          {saving ? t('saving') : t('saveLesson')}
        </button>
      </div>
    </form>
  )
}
