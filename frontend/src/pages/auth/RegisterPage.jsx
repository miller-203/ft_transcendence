import AuthPromoPanel from '../../components/features/auth/AuthPromoPanel'
import BrandLink from '../../components/ui/BrandLink'
import RegisterForm from '../../components/features/auth/RegisterForm'
import AuthOptions from '../../components/features/auth/AuthOptions'

export default function RegisterPage({ navigate }) {
  return (
    <main className="grid min-h-svh w-full place-items-center bg-admin-canvas text-admin-navy p-4 sm:p-6">
      <div className="grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-admin-navy/10 md:min-h-[min(820px,calc(100svh-3rem))] md:grid-cols-[1fr_.95fr]">
        <AuthPromoPanel
          eyebrow="GROW AT YOUR OWN PACE"
          title="Make learning part of your story."
          description="Find a path that fits you, and take the next step with LearnHub."
          decoration="bottom"
        />
        <section
          className="mx-auto flex min-w-0 w-full max-w-xl flex-col justify-center px-5 py-5 text-left sm:px-8 md:px-10"
          aria-labelledby="register-title"
        >
          <BrandLink blue navigate={navigate} className="mb-4" />
          <p className="mb-1 text-[10px] font-extrabold tracking-[0.16em] text-admin-blue">GET STARTED</p>
          <h1
            id="register-title"
            className="text-2xl font-bold tracking-tight text-admin-navy sm:text-3xl mb-8 mt-2"
          >
            Create your account
          </h1>
          <RegisterForm onSuccess={() => navigate('/dashboard')} />
          <AuthOptions registering navigate={navigate} />
        </section>
      </div>
    </main>
  )
}
