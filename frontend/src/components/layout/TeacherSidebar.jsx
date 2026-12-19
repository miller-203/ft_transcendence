import { Link } from 'react-router-dom'

const teacherItems = [
  { id: 'courses', label: 'My courses' },
  { id: 'new-course', label: 'New course' },
  { id: 'files', label: 'File library' },
]

export default function TeacherSidebar({ activeSection, onSectionChange, onSignOut }) {
  return (
    <nav className="sidebar teacher-sidebar" aria-label="Teacher navigation">
      <p className="sidebar-label">TEACHER</p>

      {teacherItems.map(item => (
        <button
          key={item.id}
          type="button"
          className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
          aria-pressed={activeSection === item.id}
          onClick={() => onSectionChange(item.id)}
        >
          {item.label}
        </button>
      ))}

      <Link className="nav-item" to="/profile">
        Profile and settings
      </Link>

      <Link className="nav-item" to="/dashboard">
        Back to Dashboard
      </Link>

      <button
        className="nav-item teacher-signout"
        type="button"
        onClick={() => onSignOut()}
      >
        Sign out
      </button>

      <p className="teacher-ownership-note">
        Teachers can edit and delete only the courses they created.
      </p>
    </nav>
  )
}
