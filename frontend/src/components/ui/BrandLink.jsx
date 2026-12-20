import { Link } from 'react-router-dom'
export default function BrandLink({ className = '', blue = false }) {
  return (
    <Link
      className={`inline-flex items-center font-display text-xl font-extrabold tracking-tight text-brand-950 ${className}`}
      to="/"
    >
      <span className={`mr-2 h-6 w-2 -skew-x-12 rounded ${blue ? 'bg-brand-600' : 'bg-brand-700'}`} />
      LearnHub
    </Link>
  )
}
