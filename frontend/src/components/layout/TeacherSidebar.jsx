import { useLanguage } from '../../context/LanguageContext'
import { Link } from 'react-router-dom'

const teacherItems = [
  { id: 'courses', label: 'myCourses' },
  { id: 'new-course', label: 'newCourse' },
  { id: 'files', label: 'fileLibrary' },
]

export default function TeacherSidebar({ activeSection, onSectionChange, onSignOut }) {
  const { t } = useLanguage()
  return (
    <nav className="sidebar teacher-sidebar" aria-label={t('teacherNavigation')}>
      <p className="sidebar-label">{t('TEACHER')}</p>

      {teacherItems.map(item => (
        <button
          key={item.id}
          type="button"
          className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
          aria-pressed={activeSection === item.id}
          onClick={() => onSectionChange(item.id)}
        >
          {t(item.label)}
        </button>
      ))}

      <Link className="nav-item" to="/profile">
        {t('profileSettings')}
      </Link>

      <Link className="nav-item" to="/dashboard">
        {t('backToDashboard')}
      </Link>

      <button
        className="nav-item teacher-signout"
        type="button"
        onClick={() => onSignOut()}
      >
        {t('signOut')}
      </button>

    </nav>
  )
}
