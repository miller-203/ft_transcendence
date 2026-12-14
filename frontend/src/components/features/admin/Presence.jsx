export default function Presence({ online }) {
  return <span className="flex items-center gap-1 text-[11px] text-slate-700">
    <span className={`size-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-neutral-300'}`} />
    {online ? 'Online' : 'Offline'}
  </span>
}
