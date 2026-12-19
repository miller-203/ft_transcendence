function Sidebar({ navigate, userType, userRole }) {
  const canManage =
    userType === 'STUDENT' &&
    (userRole === 'ADMIN' || userRole === 'MODERATOR')

  const navigationItems = [
    { id: 'home', label: 'Home', icon: '⌂', href: '/dashboard' },
    { id: 'settings', label: 'Profile and settings', icon: '⚙', href: '/profile' },
    ...(canManage
      ? [{ id: 'admin', label: 'Admin', icon: '▤', href: '/admin' }]
      : []),
  ]

  return (
    <nav className="sidebar" aria-label="Main navigation">
      <p className="sidebar-label">STUDENT</p>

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

