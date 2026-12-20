export default function LessonSidebar({ lessons, activeId, completedIds, onSelect, open }) {
  return (
    <aside id="lesson-outline" className={`learning-sidebar${open ? ' is-open' : ''}`} aria-label="Course outline">
      <div className="learning-outline-heading">
        <h2>Course content</h2>
        <p>{completedIds.length} of {lessons.length} completed</p>
        <progress aria-label="Lessons completed" value={completedIds.length} max={lessons.length || 1} />
        <small>Progress on this device</small>
      </div>
      <nav aria-label="Course lessons">
        <h3>Lessons</h3>
        <ol className="learning-lessons">
          {lessons.map((lesson, index) => {
            const completed = completedIds.includes(lesson.id)
            const active = lesson.id === activeId
            return (
              <li key={lesson.id}>
                <button type="button" className={active ? 'is-current' : ''} aria-current={active ? 'step' : undefined}
                  onClick={() => onSelect(lesson.id)}>
                  <span className={`learning-lesson-status${completed ? ' is-completed' : ''}`} aria-hidden="true">
                    {completed ? '✓' : index + 1}
                  </span>
                  <span className="learning-lesson-name" dir="auto">
                    {lesson.title}
                    {completed && <span className="sr-only"> (completed on this device)</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
    </aside>
  )
}
