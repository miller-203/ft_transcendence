function Header({ user, viewBadge, onSignOut, navigate }) {
  const initials = `${user?.firstName?.[0] ?? user?.username?.[0] ?? 'U'}${user?.lastName?.[0] ?? ''}`.toUpperCase()

  return (
    <header className="app-header">
      <a
        className="brand"
        href="/dashboard"
        onClick={(e) => {
          if (navigate) {
            e.preventDefault()
            navigate('/dashboard')
          }
        }}
      >
        <span className="brand-icon">L</span>
        <span>LearnHub</span>
      </a>

      {viewBadge && (
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {viewBadge}
        </span>
      )}

      {/* <div className="header-search">
        <span>⌕</span>
        <input
          type="search"
          placeholder="Search lessons"
          aria-label="Search lessons"
        />
      </div> */}

      <div className="header-actions">
        <button type="button">EN</button>
        <button type="button">FR</button>
        <button type="button">العربية</button>

        <button
          type="button"
          className="notification-button"
          aria-label="Notifications"
        >
          ♧
        </button>

        <div className="header-avatar">{initials}</div>

        <button type="button" onClick={onSignOut}>Sign out</button>
      </div>
    </header>
  )
}

export default Header