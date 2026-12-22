import LanguageSwitcher from '../../../components/ui/LanguageSwitcher'
import BrandLink from '../../../components/ui/BrandLink'
import AuthPromoPanel from './AuthPromoPanel'

export default function AuthPageLayout({
  titleId,
  eyebrow,
  title,
  description,
  decoration,
  minHeightClassName,
  contentClassName,
  children,
}) {
  // Keep the shared frame in one place so login and registration only define their content.
  const cardClassName = `grid w-full max-w-6xl grid-cols-1 overflow-hidden rounded-3xl bg-white shadow-2xl shadow-admin-navy/10 md:grid-cols-[1fr_.95fr] ${minHeightClassName}`

  return (
    <main className="grid min-h-svh w-full place-items-center bg-admin-canvas p-4 text-admin-navy sm:p-6">
      <div className={cardClassName}>
        <AuthPromoPanel eyebrow={eyebrow} title={title} description={description} decoration={decoration} />
        <section
          className={`mx-auto flex min-w-0 w-full flex-col justify-center text-start ${contentClassName}`}
          aria-labelledby={titleId}
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <BrandLink blue />
            <LanguageSwitcher />
          </div>
          {children}
        </section>
      </div>
    </main>
  )
}
