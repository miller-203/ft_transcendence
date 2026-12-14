const studentNavigationItems = [
  { id: 'home', label: 'Home', icon: '⌂', href: '/dashboard' },
  { id: 'lessons', label: 'My lessons', icon: '▤', href: '/dashboard' },
  { id: 'messages', label: 'Messages', icon: '✉', href: '/dashboard' },
  { id: 'friends', label: 'Friends', icon: '♧', href: '/dashboard' },
  { id: 'settings', label: 'Profile and settings', icon: '⚙', href: '/dashboard' },
]

function Sidebar({ navigate, userType }) {
  return (
    <nav className="sidebar" aria-label="Main navigation">
      <p className="sidebar-label">STUDENT</p>

      {/* {studentNavigationItems.map((item, idx) => (
        <a
          key={item.id}
          href={item.href}
          onClick={(e) => {
            if (navigate) {
              e.preventDefault()
              navigate(item.href)
            }
          }}
          className={`nav-item ${idx === 0 ? 'active' : ''}`}
        >
          <span>{item.icon}</span>
          {item.label}
        </a>
      ))} */}

      <div className="switch-views">
        <p>Switch views to see how teachers and admins use LearnHub:</p>

        <a
          href="/teacher"
          onClick={(e) => {
            if (navigate) {
              e.preventDefault()
              navigate('/teacher')
            }
          }}
        >
          Teacher dashboard
        </a>

        {userType === 'ADMIN' && (
          <a
            href="/403"
            onClick={(e) => {
              if (navigate) {
                e.preventDefault()
                navigate('/403')
              }
            }}
          >
            Admin dashboard
          </a>
        )}
      </div>
    </nav>
  )
}

export default Sidebar