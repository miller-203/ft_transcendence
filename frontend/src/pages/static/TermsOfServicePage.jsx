import BrandLink from '../../components/ui/BrandLink'

export default function TermsOfServicePage({ navigate }) {
  return (
    <main className="min-h-svh bg-slate-50 px-5 py-8 text-slate-700 sm:px-8 sm:py-12">
      <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
        <header className="border-b border-slate-100 px-6 py-6 sm:px-10">
          <BrandLink navigate={navigate} />
          <p className="mt-8 text-xs font-extrabold tracking-[0.16em] text-violet-700">LEARNHUB</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">Terms of Service</h1>
          <p className="mt-3 text-sm text-slate-500">Effective 12 December 2026</p>
        </header>

        <div className="space-y-8 px-6 py-8 leading-7 sm:px-10">
          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Agreement</h2>
            <p>By creating an account or using LearnHub, you agree to these Terms of Service and our <a className="font-semibold text-violet-700 hover:underline" href="/privacy-policy" onClick={(event) => { event.preventDefault(); navigate('/privacy-policy') }}>Privacy Policy</a>. If you do not agree, do not use the service.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Accounts</h2>
            <p>You are responsible for account information you provide and for activity performed through your account. Keep sign-in credentials secure, provide accurate details, and notify the service administrator if you believe your account is compromised. Administrators may restrict or remove accounts that violate these terms or applicable rules.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Roles and permissions</h2>
            <p>Students, teachers, moderators, and administrators have different permissions. You may only access, change, or delete content and resources that you own or are explicitly permitted to manage. Permission checks apply to courses, lessons, lesson files, profiles, reports, and API keys.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Your content</h2>
            <p>You retain ownership of content you upload or create, including profiles, course descriptions, lesson materials, and files. You give LearnHub permission to store, display, and process that content only as needed to provide the features you use. Do not upload content that you do not have the right to share.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Acceptable use</h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>Do not use LearnHub unlawfully or interfere with another person's account or use of the service.</li>
              <li>Do not attempt to bypass authentication, role checks, file protections, or API limits.</li>
              <li>Do not upload malware, harmful code, private data, or content that infringes another person's rights.</li>
              <li>Do not abuse the reporting or public API features, expose API keys, or use LearnHub to send spam.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Public API and API keys</h2>
            <p>API keys provide access to permitted public API operations. Keys are personal credentials and must be kept confidential. You are responsible for actions performed with your keys. Revoke a key immediately if it is compromised or no longer required.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Reports and moderation</h2>
            <p>Reports are used to support moderation. LearnHub administrators and moderators may review, update, or resolve reports and may restrict or remove content or accounts when reasonably necessary to protect users or maintain the service.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Availability and changes</h2>
            <p>LearnHub is provided as available and may change or experience interruptions. Features, limits, and these terms may be updated over time. Continued use after an update constitutes acceptance of the revised terms.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Disclaimer and responsibility</h2>
            <p>The service is provided without guarantees of uninterrupted availability or error-free operation. To the extent permitted by law, LearnHub is not responsible for loss resulting from unauthorized account use, service interruptions, or reliance on third-party content or integrations.</p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold text-slate-900">Termination</h2>
            <p>You may stop using LearnHub and delete your account through the available account controls. We may suspend or remove accounts or content when these terms are violated or when required to protect users and the service.</p>
          </section>

          <footer className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-6 text-sm font-semibold">
            <a className="text-violet-700 hover:underline" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}>Home</a>
            <a className="text-violet-700 hover:underline" href="/privacy-policy" onClick={(event) => { event.preventDefault(); navigate('/privacy-policy') }}>Privacy Policy</a>
          </footer>
        </div>
      </article>
    </main>
  )
}
