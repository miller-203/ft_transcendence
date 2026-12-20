import { useLanguage } from '../../../context/LanguageContext'
export default function LessonSidebar({ lessons, activeId, completedIds, onSelect, open }) {
  const { t } = useLanguage()
  return (
    <aside id="lesson-outline" className={`learning-sidebar${open ? ' is-open' : ''}`} aria-label={t('courseOutline')}>
      <div className="learning-outline-heading">
        <h2>{t('courseContent')}</h2>
        <p>{t('completedCount', { completed: completedIds.length, total: lessons.length })}</p>
        <progress aria-label={t('lessonsCompleted')} value={completedIds.length} max={lessons.length || 1} />
        <small>{t('progressOnDevice')}</small>
      </div>
      <nav aria-label={t('courseLessons')}>
        <h3>{t('lessons')}</h3>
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
                    {completed && <span className="sr-only">{' (' + t('completedOnDevice') + ')'}</span>}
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
