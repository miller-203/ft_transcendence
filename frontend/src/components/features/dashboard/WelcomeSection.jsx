function WelcomeSection({ user }) {
  const displayName = user?.firstName || user?.username || 'Student'

  return (
    <section className="welcome-section">
      <h1>Hello, {displayName}</h1>
      <p>Pick up where you left off or find something new.</p>
    </section>
  )
}

export default WelcomeSection