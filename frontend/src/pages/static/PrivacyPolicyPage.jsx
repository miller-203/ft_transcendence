import BrandLink from '../../components/ui/BrandLink'

export default function PrivacyPolicyPage({ navigate }) {
  return (
    <main className="min-h-svh bg-slate-50 px-5 py-8 text-slate-700 sm:px-8 sm:py-12">
      <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
        <header className="border-b border-slate-100 px-6 py-6 sm:px-10">
          <BrandLink navigate={navigate} />
          <p className="mt-8 text-xs font-extrabold tracking-[0.16em] text-violet-700">LEARNHUB</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Privacy Policy</h1>
          <p className="mt-3 text-sm text-slate-500">Effective 12 December 2026</p>
        </header>

        <div className="space-y-8 px-6 py-8 leading-7 sm:px-10">
          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Overview</h2>
            <p>LearnHub provides tools for creating courses, sharing lesson content, tracking learning progress, and connecting users. This policy explains what information we process and why.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Information we collect</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li><strong className="text-slate-900">Account information:</strong> name, username, email address, password, avatar, biography, account role, and account type.</li>
              <li><strong className="text-slate-900">Google sign-in information:</strong> when you choose Google sign-in, your verified Google email and provider account identifier.</li>
              <li><strong className="text-slate-900">Learning activity:</strong> course and lesson records, course progress, friendships, reports, and API key metadata.</li>
              <li><strong className="text-slate-900">Uploaded content:</strong> lesson files and their names, formats, sizes, and associated lesson records.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">How we use information</h2>
            <p>We use information to authenticate you, provide and secure the service, manage courses and lessons, calculate progress, support account and role management, prevent abuse, and operate LearnHub features you request.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Cookies and sessions</h2>
            <p>LearnHub uses an authentication session cookie to keep you signed in. The cookie is HTTP-only and is used for session verification and protected actions. Blocking the cookie may prevent sign-in and account features from working.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Storage and security</h2>
            <p>Account and application data is stored in the LearnHub database. Passwords are hashed, API key values are hashed, and access to protected resources is checked by authentication and role permissions. No method of storage or transmission is completely secure, so sensitive information should not be shared through public course content or lesson files.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Retention and deletion</h2>
            <p>We retain account and application records while an account is active or while they are needed to operate the service. Users can delete their own account from the account controls where this feature is enabled. Deleting an account removes its associated profile and related records according to the application deletion rules.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Your choices</h2>
            <p>You can update supported profile information, revoke API keys, sign out, and delete your account through the available application controls. Google sign-in can be revoked independently through your Google account settings.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Policy updates</h2>
            <p>We may update this policy as LearnHub changes. The effective date at the top will reflect the latest revision.</p>
          </section>

          <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-6 text-sm font-semibold">
            <a className="text-violet-700 hover:underline" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}>Home</a>
            <a className="text-violet-700 hover:underline" href="/terms-of-service" onClick={(event) => { event.preventDefault(); navigate('/terms-of-service') }}>Terms of Service</a>
          </footer>
        </div>
      </article>
    </main>
  )
}
