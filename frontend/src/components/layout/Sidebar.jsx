function Sidebar({ navigate, userType, userRole }) {
  const canManage =
    userRole === 'ADMIN' || userRole === 'MODERATOR'
  
  const isTeacher = userType === 'TEACHER'

  const navigationItems = [
    { id: 'home', label: 'Home', icon: '⌂', href: '/dashboard' },
    { id: 'api', label: 'Public API', icon: '↗', href: '/public-api' },
    { id: 'settings', label: 'Profile and settings', icon: '⚙', href: '/profile' },
    ...(canManage
      ? [{ id: 'admin', label: 'Admin', icon: '▤', href: '/admin' }]
      : []),
    ...(isTeacher
      ? [{ id: 'teacher', label: 'Teacher Dashboard', icon: '⇄', href: '/teacher/dashboard' }]
      : []),
  ]

  return (
    <nav className="sidebar" aria-label="Main navigation">
      <p className="sidebar-label">{userType || 'LEARNER'}</p>

      {navigationItems.map((item) => (
        <a
          key={item.id}
          href={item.href}
          onClick={(e) => {
            e.preventDefault()
            navigate(item.href)
          }}
          className={`nav-item ${item.id === 'home' ? 'active' : ''}`}
          aria-current={item.id === 'home' ? 'page' : undefined}
        >
          <span>{item.icon}</span>
          {item.label}
        </a>
      ))}
    </nav>
  )
}

export default Sidebar

