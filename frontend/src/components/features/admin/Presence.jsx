export default function Presence({ online }) {
  return <span className="flex items-center gap-1 text-[11px] text-admin-ink">
    <span className={`size-1.5 rounded-full ${online ? 'bg-admin-blue' : 'bg-slate-400'}`} />
    {online ? 'Online' : 'Offline'}
  </span>
}
