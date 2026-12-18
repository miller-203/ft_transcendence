

function WelcomeSection({ user }) {
  const displayName = user?.firstName || user?.username || 'Student'

  return (
    <section className="mt-8 mb-7">
      <h2 className="mb-2 text-2xl font-bold sm:text-3xl">
        Hello, {displayName}
      </h2>

      <p className="text-sm text-[#52557A]">
        Pick up where you left off or find something new.
      </p>
    </section>
  )
}

export default WelcomeSection