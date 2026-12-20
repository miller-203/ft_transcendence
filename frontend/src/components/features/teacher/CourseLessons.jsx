import { useEffect, useState } from 'react'
import { fetchCourseLessons, createLesson, updateLesson, deleteLesson } from '../../../api/teacherApi'
import ConfirmationDialog from './TeacherConfirmationDialog'
import LessonEditor from './LessonEditor'

export default function CourseLessons({ course, onClose, onLessonsChanged }) {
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
      <section className="teacher-form-card" aria-label="Course lessons">
        <header className="teacher-section-header">
          <div className="teacher-section-heading">
            <h2 className="teacher-lessons-heading">Lessons</h2>
            <p>{course.title}</p>
          </div>

          <div className="teacher-lesson-actions">
            <button
              type="button"
              className="teacher-primary-button"
              onClick={() => setEditor({ lesson: null })}
              disabled={lessonActionsDisabled}
            >
              New lesson
            </button>
            <button
              type="button"
              className="teacher-secondary-button"
              onClick={onClose}
              disabled={pendingDelete !== null}
            >
              Close
            </button>
          </div>
        </header>

        {loading ? (
          <p role="status" className="teacher-lessons-message">
            Loading lessons...
          </p>
        ) : error ? (
          <div>
            <p role="alert" className="teacher-form-error">{error}</p>
            <button type="button" className="teacher-retry-button" onClick={retry}>
              Try again
            </button>
          </div>
        ) : lessons.length === 0 ? (
          <p role="status" className="teacher-lessons-message">
            This course has no lessons yet.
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
                    aria-label={`Edit ${lesson.title}`}
                    onClick={() => setEditor({ lesson })}
                    disabled={lessonActionsDisabled}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="teacher-lesson-action teacher-lesson-delete"
                    aria-label={`Delete ${lesson.title}`}
                    onClick={() => requestDeleteLesson(lesson)}
                    disabled={lessonActionsDisabled}
                  >
                    Delete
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
          title="Delete lesson?"
          message={`Deleting "${pendingDelete.title}" will also remove its attachments. This cannot be undone.`}
          confirmLabel={deleting ? 'Deleting...' : 'Delete lesson'}
          busy={deleting}
          error={deleteError}
          onClose={cancelDeleteLesson}
          onConfirm={handleDeleteLesson}
        />
      )}
    </>
  )
}
