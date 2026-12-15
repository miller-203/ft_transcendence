export default function BrandLink({ navigate, className = '', blue = false }) {
  return (
    <a className={`inline-flex items-center text-xl font-extrabold tracking-tight ${blue ? 'text-admin-navy' : 'text-violet-950'} ${className}`} href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}>
      <span className={`mr-2 h-6 w-2 -skew-x-12 rounded ${blue ? 'bg-admin-blue' : 'bg-violet-600'}`} />LearnHub
    </a>
  )
}
