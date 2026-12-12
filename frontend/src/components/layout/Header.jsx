
function Header() {
  return (
    <header className="app-header">
      <a className="brand" href="#">
        <span className="brand-icon">L</span>
        <span>LearnHub</span>
      </a>

      <div className="header-search">
        <span>⌕</span>
        <input
          type="search"
          placeholder="Search lessons"
          aria-label="Search lessons"
        />
      </div>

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
          <span className="notification-count">3</span>
        </button>

        <div className="header-avatar">SA</div>
      </div>
    </header>
  )
}

export default Header
