
const navigationItems = [
  { label: 'Home', icon: '⌂', active: true },
  { label: 'My lessons', icon: '▤' },
  { label: 'Messages', icon: '✉' },
  { label: 'Friends', icon: '♧' },
  { label: 'Profile and settings', icon: '⚙' },
]

function Sidebar() {
  return (
    <nav className="sidebar" aria-label="Main navigation">
      <p className="sidebar-label">STUDENT</p>

      {navigationItems.map((item) => (
        <a
          key={item.label}
          href="#"
          className={`nav-item ${item.active ? 'active' : ''}`}
        >
          <span>{item.icon}</span>
          {item.label}
        </a>
      ))}

      <div className="switch-views">
        <p>
          Switch views to see how teachers and admins use LearnHub:
        </p>

        <a href="#">Teacher dashboard</a>
        <a href="#">Admin dashboard</a>
      </div>
    </nav>
  )
}

export default Sidebar
