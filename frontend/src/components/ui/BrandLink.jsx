export default function BrandLink({ navigate, className = '' }) {
  return (
    <a className={`inline-flex items-center text-xl font-extrabold tracking-tight text-violet-950 ${className}`} href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}>
      <span className="mr-2 h-6 w-2 -skew-x-12 rounded bg-violet-600" />LearnHub
    </a>
  )
}
