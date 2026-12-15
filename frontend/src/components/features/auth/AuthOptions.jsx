import { googleAuthUrl } from '../../../api/client'
import GoogleMark from '../../ui/GoogleMark'

export default function AuthOptions({ navigate, registering = false }) {
  const path = registering ? '/login' : '/register'
  return (
    <>
      <p className="mt-4 text-center text-xs text-admin-muted">
        {registering ? 'Already have an account?' : 'New to LearnHub?'}{' '}
        <a
          className="font-bold text-admin-blue hover:underline"
          href={path}
          onClick={(event) => {
            event.preventDefault()
            navigate(path)
          }}
        >
          {registering ? 'Sign in' : 'Create an account'}
        </a>
      </p>
      <div
        className={`${registering ? 'my-4' : 'my-8'} flex items-center gap-3 text-[10px] font-semibold tracking-widest text-admin-muted`}
      >
        <span className="h-px flex-1 bg-admin-line" />
        OR
        <span className="h-px flex-1 bg-admin-line" />
      </div>
      <button
        className={`flex ${registering ? 'h-10' : 'h-12'} w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white ${registering ? 'text-xs' : 'text-sm'} font-semibold text-admin-ink transition hover:bg-admin-canvas`}
        type="button"
        onClick={() => window.location.assign(googleAuthUrl)}
      >
        <GoogleMark />
        {registering ? 'Sign up with Google' : 'Continue with Google'}
      </button>
    </>
  )
}
