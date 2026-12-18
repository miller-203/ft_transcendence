import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { homePathFor } from '../../../config/authStorage'

const navLink =
  'rounded-lg px-3 py-2 text-sm font-medium text-blue-100 transition hover:bg-admin-panel hover:text-white'

export default function SiteHeader({ user, signOut }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const landing = pathname === '/'
  const homePath = user ? homePathFor(user.role) : '/'

  return (
    <header
      className="sticky top-0 z-20 bg-admin-navy text-white shadow-sm"
      onKeyDown={(event) => {
        if (event.key === 'Escape') setMenuOpen(false)
      }}
    >
      <div
        className={`relative mx-auto flex min-h-[72px] items-center justify-between gap-2 px-4 sm:px-8 ${landing ? 'max-w-7xl' : 'max-w-[1440px]'}`}
      >
        <Link
          to={homePath}
          className="flex items-center gap-2.5 text-xl font-bold tracking-tight sm:text-2xl"
          onClick={() => setMenuOpen(false)}
        >
          <img src="/favicon.svg" alt="" className="size-9" />
          LearnHub
        </Link>
        {user?.role !== 'ADMIN' && (
          <nav
            id="main-navigation"
            aria-label="Main navigation"
            onClick={() => setMenuOpen(false)}
            className={`${menuOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 bg-admin-navy p-4 shadow-lg md:static md:flex md:flex-row md:items-center md:p-0 md:shadow-none lg:gap-4`}
          >
            {landing ? (
              <>
                <a className={navLink} href="#features">
                  Features
                </a>
                <a className={navLink} href="#how-it-works">
                  How it works
                </a>
                <a className={navLink} href="#faq">
                  FAQ
                </a>
              </>
            ) : (
              <>
                <Link className={navLink} to="/privacy-policy">
                  Privacy
                </Link>
                <Link className={navLink} to="/terms-of-service">
                  Terms
                </Link>
              </>
            )}
            <Link className={navLink} to="/public-api">
              Public API
            </Link>
          </nav>
        )}
        <div className="flex items-center gap-2 sm:gap-5">
          {user ? (
            <button
              onClick={() => signOut()}
              className="cursor-pointer rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-admin-panel"
            >
              Log out
            </button>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold hover:text-admin-sky">
                Sign in
              </Link>
              <Link
                to="/register"
                className="hidden rounded-lg bg-admin-blue px-5 py-2.5 text-sm font-semibold transition hover:bg-blue-500 sm:block"
              >
                Get started
              </Link>
            </>
          )}
          {user?.role !== 'ADMIN' && (
            <button
              type="button"
              aria-label="Toggle navigation"
              aria-controls="main-navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-lg p-2 hover:bg-admin-panel md:hidden"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d={menuOpen ? 'M5 5l14 14M5 19 19 5' : 'M3 6h18M3 12h18M3 18h18'} />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
