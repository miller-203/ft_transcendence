function Footer({ navigate }) {
  return (
    <footer className="app-footer">
      <a href="/privacy-policy" onClick={(e) => {
        e.preventDefault()
        navigate('/privacy-policy')
      }}>Privacy Policy</a>
      <a href="/terms-of-service" onClick={(e) => {
        e.preventDefault()
        navigate('/terms-of-service')
      }}>Terms of Service</a>
    </footer>
  )
}

export default Footer
