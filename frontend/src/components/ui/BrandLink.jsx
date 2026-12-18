import { Link } from 'react-router-dom'
export default function BrandLink({ className = '', blue = false }) {
  return (
    <Link
      className={`inline-flex items-center text-xl font-extrabold tracking-tight ${blue ? 'text-admin-navy' : 'text-violet-950'} ${className}`}
      to="/"
    >
      <span className={`mr-2 h-6 w-2 -skew-x-12 rounded ${blue ? 'bg-admin-blue' : 'bg-violet-600'}`} />
      LearnHub
    </Link>
  )
}
