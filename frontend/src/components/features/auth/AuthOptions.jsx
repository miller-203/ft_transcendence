import { Link } from 'react-router-dom'
import { googleAuthUrl } from '../../../api/client'
import GoogleMark from '../../ui/GoogleMark'

export default function AuthOptions({ registering = false, googleDisabled = false }) {
  const path = registering ? '/login' : '/register'
  return (
    <>
      <p className="mt-4 text-center text-xs text-admin-muted">
        {registering ? 'Already have an account?' : 'New to LearnHub?'}{' '}
        <Link className="font-bold text-admin-blue hover:underline" to={path}>
          {registering ? 'Sign in' : 'Create an account'}
        </Link>
      </p>
      <div
        className={`${registering ? 'my-4' : 'my-8'} flex items-center gap-3 text-[10px] font-semibold tracking-widest text-admin-muted`}
      >
        <span className="h-px flex-1 bg-admin-line" />
        OR
        <span className="h-px flex-1 bg-admin-line" />
      </div>
      <a
        className={`flex ${registering ? 'h-10' : 'h-12'} w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white ${registering ? 'text-xs' : 'text-sm'} font-semibold text-admin-ink transition hover:bg-admin-canvas aria-disabled:cursor-not-allowed aria-disabled:opacity-60`}
        href={
          googleDisabled ? undefined : registering ? `${googleAuthUrl}?privacyAccepted=true` : googleAuthUrl
        }
        aria-disabled={googleDisabled}
        role="link"
        aria-describedby={registering ? 'privacy' : undefined}
      >
        <GoogleMark />
        {registering ? 'Sign up with Google' : 'Continue with Google'}
      </a>
    </>
  )
}
