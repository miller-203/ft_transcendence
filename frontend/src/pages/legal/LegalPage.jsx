import { useLanguage } from '../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const container = 'mx-auto w-full max-w-6xl px-5 sm:px-8'

// Draw the cover illustration that changes to match the current legal page.
function LegalArtwork({ privacy }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 200"
      fill="none"
      className="hidden w-56 shrink-0 md:block lg:w-72"
    >
      <defs>
        <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="var(--ds-color-illustration-blue-light)" />
          <stop offset=".6" stopColor="var(--ds-color-brand)" />
          <stop offset="1" stopColor="var(--ds-color-illustration-navy-dark)" />
        </linearGradient>
      </defs>
      <circle cx="140" cy="100" r="92" fill="var(--ds-color-illustration-blue-pale)" />
      <ellipse
        cx="140"
        cy="100"
        rx="139"
        ry="55"
        transform="rotate(-22 140 100)"
        stroke="var(--ds-color-illustration-blue)"
        strokeDasharray="4 6"
      />
      <g transform="rotate(10 140 100)" className="drop-shadow-lg">
        {privacy ? (
          <>
            <path d="M140 22Q103 47 67 49v47q0 55 73 89 73-34 73-89V49q-36-2-73-27Z" fill="var(--ds-color-illustration-navy)" />
            <path d="M140 15Q103 40 67 42v47q0 55 73 89 73-34 73-89V42q-36-2-73-27Z" fill="url(#cover)" />
            <path
              d="M140 30Q111 49 80 53v36q0 44 60 74 60-30 60-74V53q-31-4-60-23Z"
              stroke="var(--ds-color-surface)"
              strokeOpacity=".55"
              strokeWidth="2"
            />
            <path
              d="m111 92 20 20 39-43"
              stroke="white"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <rect
              x="66"
              y="31"
              width="115"
              height="152"
              rx="13"
              fill="var(--ds-color-illustration-navy)"
              transform="rotate(-19 125 107)"
            />
            <path d="M95 18h78l32 32v111q0 13-13 13H95q-13 0-13-13V31q0-13 13-13Z" fill="url(#cover)" />
            <path d="M173 18v22q0 10 10 10h22" fill="var(--ds-color-illustration-blue-mid)" />
            <path
              d="M106 60h35m-35 24h73m-73 19h73m-73 19h46"
              stroke="var(--ds-color-surface)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx="192" cy="148" r="29" fill="white" />
            <path
              d="m180 148 8 8 16-17"
              stroke="var(--ds-color-brand)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </g>
      <path
        d="M47 32q2 14 14 15-12 2-14 15-2-13-14-15 12-1 14-15M231 132q1 12 12 13-11 1-12 13-2-12-12-13 10-1 12-13"
        fill="var(--ds-color-brand)"
      />
      <circle cx="235" cy="40" r="5" fill="var(--ds-color-illustration-blue-bright)" />
    </svg>
  )
}

export default function LegalPage({ privacy = false, summary, sections }) {
  const { tr } = useLanguage()
  const title = privacy ? 'Privacy Policy' : 'Terms of Service'
  const related = privacy ? 'Terms of Service' : 'Privacy Policy'
  const localizedTitle = tr(title)
  const [active, setActive] = useState(sections[0].id)

  // Keep the browser tab title aligned with the selected legal page and language.
  useEffect(() => {
    const previousTitle = document.title
    document.title = localizedTitle + ' · LearnHub'
    return () => {
      document.title = previousTitle
    }
  }, [localizedTitle])

  // Scroll to a linked section and keep the side navigation in sync with scrolling.
  useEffect(() => {
    const items = sections.map((section) => document.getElementById(section.id))
    const target = document.getElementById(window.location.hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)

    function findVisibleSection() {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      const current = atBottom
        ? items.at(-1)
        : items.findLast((item) => item.getBoundingClientRect().top <= 120)
      setActive((current || items[0]).id)
    }
    findVisibleSection()
    window.addEventListener('scroll', findVisibleSection)
    return () => {
      window.removeEventListener('scroll', findVisibleSection)
    }
  }, [sections, title])

  return (
    <main className="min-h-screen bg-admin-canvas text-admin-navy">
      <LegalHeader privacy={privacy} title={localizedTitle} summary={summary} />
      <div className={`${container} grid items-start gap-6 py-8 lg:grid-cols-[275px_1fr] lg:gap-9 lg:py-12`}>
        <SectionNavigation sections={sections} activeSectionId={active} />
        <LegalArticle sections={sections} relatedPage={related} privacy={privacy} />
      </div>
    </main>
  )
}

// Show the page title, short summary, update date and matching illustration.
function LegalHeader({ privacy, title, summary }) {
  const { t, tr, language } = useLanguage()
  const updatedDate = new Date('2026-12-17T00:00:00Z').toLocaleDateString(language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  return (
    <header
      id="top"
      className="scroll-mt-[72px] border-b border-admin-line bg-linear-to-br from-white via-admin-canvas to-admin-tint"
    >
      <div className={`${container} flex items-center justify-between gap-8 py-10 sm:py-12`}>
        <div>
          <nav aria-label={t('breadcrumb')} className="mb-6 flex items-center gap-3 text-sm font-semibold text-admin-muted">
            <Link to="/" className="text-admin-blue hover:underline">
              {t('home')}
            </Link>
            <span aria-hidden="true">/</span>
            {title}
          </nav>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-admin-muted sm:text-lg">{tr(summary)}</p>
          <p className="mt-5 flex items-center gap-2 text-sm text-admin-muted">
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <rect x="3" y="5" width="18" height="16" rx="3" />
              <path d="M7 3v4m10-4v4M3 10h18" />
            </svg>
            {t('lastUpdated')} <time dateTime="2026-12-17">{updatedDate}</time>
          </p>
        </div>
        <LegalArtwork privacy={privacy} />
      </div>
    </header>
  )
}

// List section links and highlight the section currently in view.
function SectionNavigation({ sections, activeSectionId }) {
  const { t, tr } = useLanguage()
  return (
    <nav
      aria-label={t('onThisPage')}
      className="rounded-2xl border border-admin-line bg-white p-4 shadow-sm lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:overflow-y-auto"
    >
      <h2 className="px-3 py-2 text-xs font-bold uppercase tracking-[.14em] text-admin-muted">
        {t('onThisPage')}
      </h2>
      <ol className="mt-2 grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
        {sections.map(({ id, heading }, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={activeSectionId === id ? 'location' : undefined}
              className="flex gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-admin-muted transition hover:bg-admin-canvas aria-[current=location]:bg-admin-tint aria-[current=location]:font-semibold aria-[current=location]:text-admin-blue"
            >
              <span className="tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              {tr(heading)}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

// Render the legal text and the link to its companion page.
function LegalArticle({ sections, relatedPage, privacy }) {
  const { t, tr, language } = useLanguage()
  const relatedPagePath = privacy ? '/terms-of-service' : '/privacy-policy'

  return (
    <article className="divide-y divide-admin-line rounded-2xl border border-admin-line bg-white px-5 shadow-sm sm:px-10">
      {sections.map(({ id, heading, paragraphs }, index) => (
        <section key={id} id={id} tabIndex={-1} className="scroll-mt-24 py-8">
          <h2 className="mb-4 flex items-center gap-3 text-xl font-bold tracking-tight sm:text-2xl">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-admin-tint text-sm font-bold text-admin-blue">
              {String(index + 1).padStart(2, '0')}
            </span>
            {tr(heading)}
          </h2>
          {paragraphs.map((paragraph, paragraphIndex) => (
            <p key={`${id}-${paragraphIndex}`} className="mt-3 leading-7 text-admin-ink">
              {typeof paragraph === 'string' ? tr(paragraph) : paragraph}
            </p>
          ))}
        </section>
      ))}
      <footer className="flex flex-wrap justify-between gap-5 py-7 text-sm font-semibold text-admin-blue">
        <a className="hover:underline" href="#top">
          ↑ {t('backToTop')}
        </a>
        <Link className="hover:underline" to={relatedPagePath}>
          {tr(relatedPage)} {language === 'ar' ? '←' : '→'}
        </Link>
      </footer>
    </article>
  )
}
