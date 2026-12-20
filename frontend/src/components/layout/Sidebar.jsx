import { useLanguage } from '../../context/LanguageContext'
function Sidebar({ navigate, userType, userRole }) {
  const { t } = useLanguage()
  const canManage =
    userRole === 'ADMIN' || userRole === 'MODERATOR'

  const isTeacher = userType === 'TEACHER'

  const navigationItems = [
    { id: 'home', label: t('home'), icon: '⌂', href: '/dashboard' },
    { id: 'api', label: t('publicApi'), icon: '↗', href: '/public-api' },
    { id: 'settings', label: t('profileSettings'), icon: '⚙', href: '/profile' },
    ...(isTeacher
      ? [{ id: 'teacher', label: t('teacherDashboard'), icon: '⇄', href: '/teacher/dashboard' }]
      : []),
    ...(canManage
      ? [{ id: 'admin', label: t('admin'), icon: '▤', href: '/admin' }]
      : []),
  ]

  return (
    <nav className="sidebar" aria-label={t('mainNavigation')}>
      <p className="sidebar-label">{t(userType || 'LEARNER')}</p>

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

