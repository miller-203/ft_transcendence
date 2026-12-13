import { useEffect, useState } from 'react'
import LessonFilesManager from './LessonFilesManager'

function TeacherLessonEditor({
  course,
  lessons,
  loadingLessons,
  editingLesson,
  lessonFiles,
  onSelectLesson,
  onNewLesson,
  onSaveLesson,
  onDeleteLesson,
  onUploadFile,
  onDeleteFile,
}) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [publishToStudents, setPublishToStudents] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editingLesson) {
      setTitle(editingLesson.title || '')
      setContent(editingLesson.content || '')
      setPublishToStudents(true)
    } else {
      setTitle('')
      setContent('')
      setPublishToStudents(true)
    }
  }, [editingLesson])

  if (!course) return null

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    setSaving(true)
    try {
      await onSaveLesson(
        { title: title.trim(), content: content.trim() },
        editingLesson?.id || null
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Lessons list */}
      <section className="activity-card">
        <div className="activity-heading">
          <h2>Lessons — {course.title}</h2>
          <button type="button" className="text-button" onClick={onNewLesson}>
            + New lesson
          </button>
        </div>

        {loadingLessons ? (
          <p className="text-sm text-slate-500">Loading lessons...</p>
        ) : lessons.length === 0 ? (
          <p className="text-sm text-slate-500">No lessons yet for this course.</p>
        ) : (
          <ul className="space-y-2">
            {lessons.map((lesson) => (
              <li
                key={lesson.id}
                className={`flex items-center justify-between rounded-xl border p-3 ${
                  editingLesson?.id === lesson.id
                    ? 'border-indigo-300 bg-indigo-50/40'
                    : 'border-slate-200'
                }`}
              >
                <span className="text-sm font-semibold text-slate-900">{lesson.title}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectLesson(lesson)}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50"
                  >
                    Edit lesson
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteLesson(lesson.id)}
                    className="rounded-md border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Edit / Create Lesson Form */}
      <section className="activity-card">
        <h2>{editingLesson ? 'Edit lesson' : 'Create lesson'}</h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Lesson title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Intro to JavaScript"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Content</label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              placeholder="Write your lesson content..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={publishToStudents}
              onChange={(e) => setPublishToStudents(e.target.checked)}
            />
            Publish this lesson to students
          </label>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save lesson'}
            </button>
            <button
              type="button"
              onClick={onNewLesson}
              className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>

        <LessonFilesManager
          lessonId={editingLesson?.id}
          files={lessonFiles}
          onUploadFile={onUploadFile}
          onDeleteFile={onDeleteFile}
        />
      </section>
    </div>
  )
}

export default TeacherLessonEditor