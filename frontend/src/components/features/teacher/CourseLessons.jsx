import { useState, useEffect } from 'react'
import {
  fetchCourseLessons,
  createLesson,
  updateLesson,
  deleteLesson
} from '../../../api/teacherApi'

import ConfirmationDialog from '../admin/ConfirmationDialog'
import LessonAttachments from './LessonAttachments'


import LessonEditor from './LessonEditor'

export default function CourseLessons({ course, onClose }) {

  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editor, setEditor] = useState(null)

  const [lessonsRevision, setLessonsRevision] = useState(0)

  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleteError, setDeleteError] = useState('')


  const lessonActionsDisabled =
    editor !== null || pendingDelete !== null


  const courseId = course.id

  useEffect(() => {

    const controller = new AbortController()

    async function loadLessons() {

      try {

        const data = await fetchCourseLessons(
          courseId,
          controller.signal
        )

        if (!controller.signal.aborted) {
          setLessons(data)
        }

      } catch (err) {

        if (!controller.signal.aborted) {
          setError(err.message)
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }

      }
    }

    loadLessons()

    return () => controller.abort()

  }, [courseId, lessonsRevision])

    async function handleSaveLesson(values) {

      if (editor === null) return

      const lesson = editor.lesson

      if (lesson) {

        await updateLesson(
          courseId,
          lesson.id,
          values
        )

      } else {

        await createLesson(
          courseId,
          values
        )

      }

      setEditor(null)

      setLoading(true)
      setError('')

      setLessonsRevision(revision => revision + 1)
    }

    function requestDeleteLesson(lesson) {

        if (lessonActionsDisabled) return
        
        setDeleteError('')
        setPendingDelete(lesson)
        
    }

    function cancelDeleteLesson() {

        setPendingDelete(null)

    }

    async function handleDeleteLesson() {

      if (!pendingDelete) return

      const lessonId = pendingDelete.id

      try {

        await deleteLesson(courseId, lessonId)

        setLoading(true)
        setError('')

        setLessonsRevision(revision => revision + 1)

      } catch (err) {

        setDeleteError(
          err.message || 'Could not delete lesson.'
        )

      } finally {

        setPendingDelete(null)

      }
    }

  return (
    <section className="teacher-lessons-card">

      <header className="teacher-lessons-header">

        <div>
          <h2>Lessons</h2>
          <p>{course.title}</p>
        </div>

        <div className="teacher-lesson-actions">

            <button
              type="button"
              className="teacher-primary-button"
              disabled={lessonActionsDisabled}
              onClick={() => setEditor({ lesson: null })}
            >
              New lesson
            </button>

            <button
              type="button"
              className="teacher-cancel-button"
              disabled={lessonActionsDisabled}
              onClick={onClose}
            >
              Close
            </button>

        </div>

      </header>

      {loading ? (

        <p role="status">Loading lessons...</p>

      ) : error ? (

        <p role="alert">{error}</p>

      ) : lessons.length === 0 ? (

        <p>This course has no lessons yet.</p>

      ) : (

        <ul className="teacher-lessons-list">

            {deleteError && (

              <p
                role="alert"
                className="teacher-form-error"
              >
                {deleteError}
              </p>

            )}

            {lessons.map((lesson) => (

              <li
                key={lesson.id}
                className="teacher-lesson-row"
              >
            
                <span>{lesson.title}</span>

                <div className="teacher-lesson-actions">

                  <button
                    type="button"
                    className="teacher-edit-button"
                    disabled={lessonActionsDisabled}
                    onClick={() => setEditor({ lesson })}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="teacher-delete-button"
                    disabled={lessonActionsDisabled}
                    onClick={() => requestDeleteLesson(lesson)}
                  >
                    Delete
                  </button>

                </div>

              </li>

            ))}

        </ul>

      )}

        {editor !== null && (

          <LessonEditor
            key={editor.lesson?.id ?? 'new'}
            course={course}
            lesson={editor.lesson}
            onSave={handleSaveLesson}
            onCancel={() => setEditor(null)}
          />
          
        )}

        {editor?.lesson && (

          <LessonAttachments
            key={editor.lesson.id}
            lessonId={editor.lesson.id}
          />
                
        )}

        {pendingDelete && (

          <ConfirmationDialog

            title="Delete lesson?"

            message={`Deleting "${pendingDelete.title}" will also delete its attachments. This action cannot be undone.`}

            confirmLabel="Delete lesson"

            onClose={cancelDeleteLesson}

            onConfirm={handleDeleteLesson}

          />

        )}

    </section>
  )
}

