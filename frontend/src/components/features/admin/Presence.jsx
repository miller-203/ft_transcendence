export default function Presence({ online }) {
  return <span className="flex items-center gap-1 text-[10px] text-neutral-500">
    <span className={`size-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-neutral-300'}`} />
    {online ? 'Online' : 'Offline'}
  </span>
}
