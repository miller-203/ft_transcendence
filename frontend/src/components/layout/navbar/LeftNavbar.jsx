const links = [
  { label: 'Home', icon: '⌂', key: 'home' },
  { label: 'Profile settings', icon: '◎', key: 'profile' },
  { label: 'My lessons', icon: '▤', key: 'lessons' },
]

export default function LeftNavbar({ active = 'home', onNavigate, onLogout, canManage, onOpenAdmin }) {
  return <aside className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-6 lg:min-h-[calc(100svh-3rem)]">
    <a href="/dashboard" onClick={(event) => { event.preventDefault(); onNavigate('home') }} className="px-3 py-2 text-xl font-extrabold tracking-tight text-violet-950">LearnHub<span className="text-violet-600">.</span></a>
    <p className="mb-2 mt-8 px-3 text-[10px] font-extrabold tracking-[.18em] text-slate-400">YOUR SPACE</p>
    <nav className="space-y-1">{links.map((link) => <button key={link.key} onClick={() => onNavigate(link.key)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${active === link.key ? 'bg-violet-50 text-violet-800' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-50 text-lg">{link.icon}</span>{link.label}</button>)}</nav>
    {canManage && <button onClick={onOpenAdmin} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-500 transition hover:bg-violet-50 hover:text-violet-800"><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-50 text-lg">⚙</span>Admin</button>}
    <button onClick={onLogout} className="mt-auto flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-700"><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-50">↪</span>Log out</button>
  </aside>
}
