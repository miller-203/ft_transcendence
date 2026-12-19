function Header({
  user,
  onSignOut,
  navigate,
  variant = 'student'
}) {
  const isTeacher = variant === 'teacher'

  const initials = `${user?.firstName?.[0] ?? user?.username?.[0] ?? 'U'}${user?.lastName?.[0] ?? ''}`.toUpperCase()

  return (
    <header className={isTeacher ? "app-header teacher-header" : "app-header"}>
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
        <span className="brand-icon">
          {isTeacher ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" />
              <path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
            </svg>
          ) : 'L'}
        </span>

        <span>LearnHub</span>
      </a>

      <div className="header-actions">
        {isTeacher ? (
          <>
            <span className="teacher-view">
              Teacher view
            </span>

            <a
              className="header-avatar"
              href="/profile"
              aria-label="Profile and settings"
              onClick={(e) => {
                if (navigate) {
                  e.preventDefault()
                  navigate('/profile')
                }
              }}
            >
              {initials}
            </a>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled
              title="Language switching is not implemented yet"
            >
              EN
            </button>

            <button
              type="button"
              disabled
              title="Language switching is not implemented yet"
            >
              FR
            </button>

            <button
              type="button"
              disabled
              title="Language switching is not implemented yet"
            >
              العربية
            </button>

            <div className="header-avatar">
              {initials}
            </div>

            <button type="button" onClick={() => onSignOut()}>
              Sign out
            </button>
          </>
        )}
      </div>
    </header>
  )
}

export default Header
