import { useLanguage } from '../../context/LanguageContext'
import { Link } from 'react-router-dom'
import learningArt from './components/learning.svg'

const features = [
  {
    title: 'Structured courses',
    text: 'Follow a course from the first lesson to the last, with materials in one place.',
    icon: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  },
  {
    title: 'Progress tracking',
    text: 'See which lessons you’ve finished and pick up where you left off.',
    icon: 'M3 3v18h18M7 15l5-5 3 3 6-7m-5 0h5v5',
  },
  {
    title: 'Learning community',
    text: 'Find classmates, add friends and see who’s online as you study.',
    icon: 'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4a3.5 3.5 0 0 1 0 7m2 4q4 1 4 6',
  },
]

const steps = [
  ['Create your account', 'Choose a username and an avatar, then sign in with your email or username.'],
  ['Choose your role', 'Register as a student to learn or as a teacher to share your own lessons.'],
  ['Build your network', 'Open your profile to find friends and connect with other learners.'],
]

const questions = [
  [
    'Can I teach on LearnHub?',
    'Yes. Choose “Teach as an instructor” when you create your account with an email and password.',
  ],
  [
    'How do I add a friend?',
    'Sign in, open Profile settings and find the person under Add Friends. Select Add Friend to connect.',
  ],
  [
    'How do I sign in?',
    'Register with your email and a password. You can then sign in with either your username or email.',
  ],
]

const container = 'mx-auto w-full max-w-7xl px-5 sm:px-8'
const primary =
  'inline-flex items-center justify-center gap-3 rounded-xl bg-admin-blue px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-admin-blue/15 transition hover:bg-admin-accent'
const eyebrow = 'text-xs font-bold uppercase tracking-[0.16em] text-admin-blue'

// Introduce LearnHub and link visitors to registration or the page sections below.
function HeroSection() {
  const { t, language } = useLanguage()
  return (
    <section className="overflow-hidden bg-linear-to-br from-white via-admin-canvas to-admin-tint">
      <div
        className={`${container} grid items-center gap-4 py-12 text-center md:grid-cols-2 md:py-16 md:text-start lg:py-20`}
      >
        <div>
          <p className={`${eyebrow} inline-flex items-center gap-3`}>
            <span className="h-0.5 w-8 bg-admin-blue" />
            {t('onlinePlatform')}
          </p>
          <h1 className="mt-5 text-[clamp(2.35rem,5.35vw,4.75rem)] leading-[1.06] font-extrabold tracking-[-0.055em]">
            {t('learnTogether')}
            <br />
            <span className="text-admin-blue">{t('growTogether')}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-admin-muted md:mx-0 lg:text-lg">
            {t('heroDescription')}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link className={primary} to="/register">
              {t('getStarted')}{' '}
              <span aria-hidden="true" className="text-lg leading-none">
                {language === 'ar' ? '←' : '→'}
              </span>
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded-xl border border-admin-line bg-white px-5 py-3.5 text-sm font-bold transition hover:border-admin-blue hover:text-admin-blue"
            >
              {t('howItWorks')}
            </a>
          </div>
        </div>
        <img
          className="mx-auto w-full max-w-md md:max-w-none"
          src={learningArt}
          alt=""
          width="600"
          height="460"
        />
      </div>
    </section>
  )
}

// Show the three main things a learner can do on LearnHub.
function FeatureList() {
  const { t, tr } = useLanguage()
  return (
    <section
      id="features"
      className={`${container} grid scroll-mt-20 gap-8 py-14 md:grid-cols-3 lg:gap-14 lg:py-16`}
      aria-label={t('features')}
    >
      {features.map(({ title, text, icon }) => (
        <article key={title} className="flex items-start gap-4 md:flex-col lg:flex-row">
          <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-admin-tint text-admin-blue">
            <svg
              width="25"
              height="25"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={icon} />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight">{tr(title)}</h2>
            <p className="mt-2 text-sm leading-6 text-admin-muted">{tr(text)}</p>
          </div>
        </article>
      ))}
    </section>
  )
}

// Explain the three steps from account creation to learning with others.
function HowItWorksSection() {
  const { t, tr, language } = useLanguage()
  return (
    <section id="how-it-works" className="scroll-mt-[72px] bg-admin-navy py-16 text-white">
      <div className={container}>
        <h2 className="text-3xl font-bold tracking-tight">{t('howItWorks')}</h2>
        <ol className="my-9 grid gap-8 md:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title} className="border-t border-white/20 pt-5">
              <span className="text-sm font-bold text-admin-sky">0{index + 1}</span>
              <h3 className="mt-3 text-xl font-semibold">{tr(title)}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-blue-100">{tr(text)}</p>
            </li>
          ))}
        </ol>
        <Link className={primary} to="/register">
          {t('createYourAccount')} {language === 'ar' ? '←' : '→'}
        </Link>
      </div>
    </section>
  )
}

// Give short answers to common questions before a visitor registers.
function FrequentlyAskedQuestions() {
  const { t, tr } = useLanguage()
  return (
    <section id="faq" className={`${container} grid scroll-mt-[72px] gap-8 py-16 md:grid-cols-[1fr_1.6fr]`}>
      <div>
        <p className={eyebrow}>{t('faq')}</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">{t('commonQuestions')}</h2>
      </div>
      <div className="divide-y divide-admin-line">
        {questions.map(([question, answer]) => (
          <details key={question} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold">
              {tr(question)}
              <span aria-hidden="true" className="text-xl text-admin-blue group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-admin-muted">{tr(answer)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

// Keep the two legal pages easy to reach from the landing page.
function HomeFooter() {
  const { t } = useLanguage()
  return (
    <footer className="border-t border-admin-line bg-admin-canvas text-sm text-admin-muted">
      <div className={`${container} flex flex-wrap items-center justify-between gap-5 py-7`}>
        <span className="font-bold text-admin-navy">© LearnHub</span>
        <div className="flex gap-5">
          <Link className="hover:underline" to="/privacy-policy">
            {t('privacyPolicy')}
          </Link>
          <Link className="hover:underline" to="/terms-of-service">
            {t('termsOfService')}
          </Link>
        </div>
      </div>
    </footer>
  )
}

export default function HomePage() {
  return (
    <>
      <main className="bg-white text-admin-navy">
        <HeroSection />
        <FeatureList />
        <HowItWorksSection />
        <FrequentlyAskedQuestions />
      </main>
      <HomeFooter />
    </>
  )
}
