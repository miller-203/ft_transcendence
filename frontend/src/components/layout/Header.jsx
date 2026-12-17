function Header({ user,onSignOut, navigate }) {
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

      <div className="header-actions">
        <button type="button">EN</button>
        <button type="button">FR</button>
        <button type="button">العربية</button>


        <div className="header-avatar">{initials}</div>

        <button type="button" onClick={onSignOut}>Sign out</button>
      </div>
    </header>
  )
}

export default Header