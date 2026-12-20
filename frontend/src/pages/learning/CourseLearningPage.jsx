import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { fetchLearningCourse } from '../../api/learningApi'
import LessonSidebar from '../../components/features/learning/LessonSidebar'
import LessonContent from '../../components/features/learning/LessonContent'
import { readCompletedLessons, saveCompletedLessons } from '../../utils/learningProgress'
import '../../assets/styles/courseLearning.css'

function LearningHeader() {
  return (
    <header className="learning-header">
      <Link className="learning-brand" to="/dashboard" aria-label="LearnHub – back to dashboard">
        <span className="learning-brand-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" />
            <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
          </svg>
        </span>
        LearnHub
      </Link>
    </header>
  )
}

function CourseReader({ courseId, userId, course, lessons }) {
  const [params, setParams] = useSearchParams()
  const [outlineOpen, setOutlineOpen] = useState(false)
  const [completedIds, setCompletedIds] = useState(() => readCompletedLessons(userId, courseId))
  const [storageFailed, setStorageFailed] = useState(false)
  const headingRef = useRef(null)

  const selectedId = params.get('lesson')
  const index = selectedId === null ? 0 : lessons.findIndex(lesson => String(lesson.id) === selectedId)
  const lesson = lessons[index]

  
  const completed = lessons.filter(item => completedIds.includes(item.id)).map(item => item.id)
  const isCompleted = Boolean(lesson && completed.includes(lesson.id))

  useEffect(() => {
    if (lesson?.id && headingRef.current) {
      headingRef.current.focus({ preventScroll: true })
      window.scrollTo({ top: 0 })
    }
  }, [lesson?.id])

  function selectLesson(id) {
    setParams({ lesson: String(id) })
    setOutlineOpen(false)
  }

  function toggleCompletion() {
    if (!lesson) return
    const next = isCompleted ? completed.filter(id => id !== lesson.id) : [...completed, lesson.id]
    setCompletedIds(next)
    setStorageFailed(!saveCompletedLessons(userId, courseId, next))
  }

  if (lessons.length === 0) return (
    <main className="learning-state">
      <h1 dir="auto">{course.title}</h1>
      <p>This course does not have any lessons yet.</p>
      <Link className="learning-button learning-secondary" to="/dashboard">Back to dashboard</Link>
    </main>
  )

  return (
    <div className="learning-layout">
      <button type="button" className="learning-outline-toggle" aria-expanded={outlineOpen} aria-controls="lesson-outline"
        onClick={() => setOutlineOpen(open => !open)}>
        {outlineOpen ? 'Hide course content' : 'Show course content'}
        <span aria-hidden="true">{outlineOpen ? '−' : '+'}</span>
      </button>
      <LessonSidebar lessons={lessons} activeId={lesson?.id} completedIds={completed} onSelect={selectLesson} open={outlineOpen} />
      <main className="learning-main">
        {!lesson ? (
          <section className="learning-article">
            <h1>Lesson not found</h1>
            <p>Choose a lesson in the course outline or start from the beginning.</p>
            <button type="button" className="learning-button learning-primary" onClick={() => selectLesson(lessons[0].id)}>Open first lesson</button>
          </section>
        ) : (
          <article className="learning-article">
            <header className="learning-article-header">
              <p className="learning-course-title" dir="auto">{course.title}</p>
              <div className="learning-position">Lesson {index + 1} of {lessons.length}</div>
              <h1 ref={headingRef} tabIndex={-1} dir="auto">{lesson.title}</h1>
            </header>

            <LessonContent key={lesson.id} lesson={lesson} />

            <footer className="learning-article-footer">
              <div className="learning-completion">
                <button type="button" aria-pressed={isCompleted} className={`learning-button learning-secondary${isCompleted ? ' learning-done' : ''}`} onClick={toggleCompletion}>
                  {isCompleted ? '✓ Completed – undo' : 'Mark as completed'}
                </button>
                <p role="status" className="learning-muted">
                  {storageFailed ? 'Could not save progress. It will be lost when you leave.' : completed.length === lessons.length ? 'All lessons marked complete on this device.' : 'Completion is saved in this browser only.'}
                </p>
              </div>
              <nav className="learning-navigation" aria-label="Lesson navigation">
                <button type="button" className="learning-button learning-secondary" disabled={index === 0}
                  onClick={() => selectLesson(lessons[index - 1].id)}>
                  <span aria-hidden="true">←</span> Previous Lesson
                </button>
                <span className="learning-navigation-position">{index + 1} / {lessons.length}</span>
                <button type="button" className="learning-button learning-primary" disabled={index === lessons.length - 1}
                  onClick={() => selectLesson(lessons[index + 1].id)}>
                  Next Lesson <span aria-hidden="true">→</span>
                </button>
              </nav>
            </footer>
          </article>
        )}
      </main>
    </div>
  )
}

function LearningCourse({ courseId, userId }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchLearningCourse(courseId, controller.signal)
      .then(result => {
        if (!controller.signal.aborted) setData(result)
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message || 'Could not load course.')
      })
    return () => controller.abort()
  }, [courseId, retry])

  if (error) return (
    <main className="learning-state">
      <h1>Could not open course</h1>
      <p role="alert">{error}</p>
      <button type="button" className="learning-button learning-primary" onClick={() => {
        setError('')
        setRetry(n => n + 1)
      }}>Try again</button>
      <Link className="learning-text-button" to="/dashboard">Back to dashboard</Link>
    </main>
  )
  if (!data) return <main className="learning-state"><p role="status">Loading course…</p></main>
  return <CourseReader courseId={courseId} userId={userId} {...data} />
}

export default function CourseLearningPage({ user }) {
  const { courseId } = useParams()
  const id = Number(courseId)
  const validId = /^[1-9]\d*$/.test(courseId) && Number.isSafeInteger(id)

  return (
    <div className="course-learning">
      <LearningHeader />
      {validId ? (
        <LearningCourse key={`${user.id}:${id}`} courseId={id} userId={user.id} />
      ) : (
        <main className="learning-state">
          <h1>Invalid course</h1>
          <Link className="learning-button learning-secondary" to="/dashboard">Back to dashboard</Link>
        </main>
      )}
    </div>
  )
}
