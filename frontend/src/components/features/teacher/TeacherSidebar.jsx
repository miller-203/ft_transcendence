const teacherNavItems = [
  { id: 'my-courses', label: 'My courses', icon: '▤' },
  { id: 'new-course', label: 'New course', icon: '+' },
  { id: 'file-library', label: 'File library', icon: '📁' },
]

function TeacherSidebar({ activeSection, onSelectSection, navigate }) {
  return (
    <nav className="sidebar" aria-label="Teacher navigation">
      <p className="sidebar-label">TEACHER</p>

      {teacherNavItems.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelectSection(item.id)}
          className={`nav-item border-0 bg-transparent text-left cursor-pointer ${
            activeSection === item.id ? 'active' : ''
          }`}
        >
          <span>{item.icon}</span>
          {item.label}
        </button>
      ))}

      <div className="switch-views">
        <p>Teachers can edit and delete only the courses they created.</p>
        <a
          href="/dashboard"
          onClick={(e) => {
            if (navigate) {
              e.preventDefault()
              navigate('/dashboard')
            }
          }}
        >
          Student view
        </a>
      </div>
    </nav>
  )
}

export default TeacherSidebar