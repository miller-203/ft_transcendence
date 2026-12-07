export default function AuthPromoPanel({ eyebrow, title, description, decoration = 'top' }) {
  const decorationClass = decoration === 'bottom' ? '-bottom-80 -left-36 h-[520px] w-[520px]' : '-right-44 -top-44 h-[440px] w-[440px]'

  return (
    <aside className="relative hidden h-full min-h-0 flex-col justify-center overflow-hidden bg-gradient-to-br from-indigo-900 via-violet-700 to-violet-500 p-[10%] text-white md:flex">
      <div className={`absolute rounded-full border border-white/15 ${decorationClass}`} />
      <div className="relative">
        <span className="mb-16 grid h-13 w-13 place-items-center rounded-2xl border border-white/30 bg-white/10 text-2xl font-extrabold">L</span>
        <p className="mb-3 text-[11px] font-extrabold tracking-[0.16em] text-violet-200">{eyebrow}</p>
        <h2 className="mb-4 max-w-sm text-5xl font-bold leading-tight tracking-tight">{title}</h2>
        <p className="max-w-sm text-sm leading-7 text-violet-100">{description}</p>
      </div>
      <span className="absolute bottom-10 text-xs text-violet-200">LearnHub · Learn together</span>
    </aside>
  )
}
