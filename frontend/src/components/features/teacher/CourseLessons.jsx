import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { fetchCourseLessons, createLesson, updateLesson, deleteLesson } from '../../../api/teacherApi'
import ConfirmationDialog from './TeacherConfirmationDialog'
import LessonEditor from './LessonEditor'

export default function CourseLessons({ course, onClose, onLessonsChanged }) {
  const { t, tError } = useLanguage()
  const courseId = course.id
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [editor, setEditor] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const lessonActionsDisabled = editor !== null || pendingDelete !== null

  useEffect(() => {
    let isCancelled = false

    async function loadLessons() {
      try {
        const data = await fetchCourseLessons(courseId)

        if (!Array.isArray(data)) {
          throw new Error('Invalid lessons response.')
        }

        if (!isCancelled) setLessons(data)
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Could not load lessons.')
        }
      } finally {
        if (!isCancelled) setLoading(false)
      }
    }

    loadLessons()

    return () => {
      isCancelled = true
    }
  }, [courseId, retryCount])

  function retry() {
    setLoading(true)
    setError('')
    setRetryCount(count => count + 1)
  }

  async function handleSaveLesson(values) {
    if (editor === null) return

    const lesson = editor.lesson

    if (lesson) {
      await updateLesson(courseId, lesson.id, values)
    } else {
      await createLesson(courseId, values)
      onLessonsChanged()
    }

    setEditor(null)
    retry()
  }

  function requestDeleteLesson(lesson) {
    if (lessonActionsDisabled) return

    setDeleteError('')
    setPendingDelete(lesson)
  }

  function cancelDeleteLesson() {
    if (deleting) return

    setPendingDelete(null)
    setDeleteError('')
  }

  async function handleDeleteLesson() {
    if (!pendingDelete || deleting) return

    setDeleting(true)
    setDeleteError('')

    try {
      await deleteLesson(courseId, pendingDelete.id)
      setPendingDelete(null)
      retry()
      onLessonsChanged()
    } catch (err) {
      setDeleteError(err.message || 'Could not delete lesson.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <section className="teacher-form-card" aria-label={t('courseLessons')}>
        <header className="teacher-section-header">
          <div className="teacher-section-heading">
            <h2 className="teacher-lessons-heading">{t('lessons')}</h2>
            <p>{course.title}</p>
          </div>

          <div className="teacher-lesson-actions">
            <button
              type="button"
              className="teacher-primary-button"
              onClick={() => setEditor({ lesson: null })}
              disabled={lessonActionsDisabled}
            >
              {t('newLesson')}
            </button>
            <button
              type="button"
              className="teacher-secondary-button"
              onClick={onClose}
              disabled={pendingDelete !== null}
            >
              {t('close')}
            </button>
          </div>
        </header>

        {loading ? (
          <p role="status" className="teacher-lessons-message">
            {t('loadingLessons')}
          </p>
        ) : error ? (
          <div>
            <p role="alert" className="teacher-form-error">{tError(error, 'lessonsError')}</p>
            <button type="button" className="teacher-retry-button" onClick={retry}>
              {t('tryAgain')}
            </button>
          </div>
        ) : lessons.length === 0 ? (
          <p role="status" className="teacher-lessons-message">
            {t('noLessons')}
          </p>
        ) : (
          <ul className="teacher-lessons-list">
            {lessons.map(lesson => (
              <li key={lesson.id} className="teacher-lesson-row">
                <span>{lesson.title}</span>
                <div className="teacher-lesson-row-actions">
                  <button
                    type="button"
                    className="teacher-lesson-action"
                    aria-label={t('editItem', { title: lesson.title })}
                    onClick={() => setEditor({ lesson })}
                    disabled={lessonActionsDisabled}
                  >
                    {t('edit')}
                  </button>
                  <button
                    type="button"
                    className="teacher-lesson-action teacher-lesson-delete"
                    aria-label={t('deleteItem', { title: lesson.title })}
                    onClick={() => requestDeleteLesson(lesson)}
                    disabled={lessonActionsDisabled}
                  >
                    {t('delete')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editor !== null && (
        <LessonEditor
          key={editor.lesson?.id ?? 'new'}
          course={course}
          lesson={editor.lesson}
          onSave={handleSaveLesson}
          onCancel={() => setEditor(null)}
        />
      )}

      {pendingDelete && (
        <ConfirmationDialog
          title={t('deleteLessonQuestion')}
          message={t('deleteLessonMessage', { title: pendingDelete.title })}
          confirmLabel={deleting ? t('deleting') : t('deleteLesson')}
          busy={deleting}
          error={deleteError ? tError(deleteError, 'deleteLessonError') : ''}
          onClose={cancelDeleteLesson}
          onConfirm={handleDeleteLesson}
        />
      )}
    </>
  )
}
