import Presence from './Presence'
import RegistrationChart from './RegistrationChart'

const panelClass = 'min-w-0 rounded-[11px] border border-neutral-200 bg-white p-[21px] transition hover:shadow-lg max-[700px]:p-4'
const headingClass = 'flex items-start justify-between gap-3'
const headingTitleClass = 'm-0 text-[13px] font-semibold'
const headingSubClass = 'mt-[5px] text-[10px] text-neutral-400'
const iconClass = 'grid h-[30px] w-[30px] place-items-center rounded-lg bg-neutral-100 text-[15px] text-neutral-600'
const textButtonClass = 'cursor-pointer border-0 bg-transparent text-[11px] font-semibold text-neutral-700 hover:text-neutral-400'
const avatarClass = 'absolute right-4 top-1/2 -translate-y-1/2 grid h-[31px] w-[31px] shrink-0 place-items-center rounded-full border border-neutral-200 bg-neutral-100 text-[11px] font-bold text-neutral-800'

function MetricCard({ label, value, note, icon, emphasis = false }) {
  return <article className={`relative rounded-[11px] border px-4 py-3 transition hover:shadow-lg ${emphasis ? 'border-neutral-950 bg-neutral-950 text-white' : 'border-neutral-200 bg-white text-neutral-950'}`}>
    <div className={`flex items-center justify-between text-xs font-medium max-[700px]:text-[10px] ${emphasis ? 'text-neutral-300' : 'text-neutral-500'}`}><span>{label}</span><span className={`absolute right-4 top-1/2 -translate-y-1/2 grid h-[31px] w-[31px] place-items-center rounded-lg border text-base max-[700px]:h-[26px] max-[700px]:w-[26px] max-[700px]:text-[13px] ${emphasis ? 'border-neutral-700 text-white' : 'border-neutral-200 text-neutral-800'}`}>{icon}</span></div>
    <strong className="mt-1 block text-[24px] font-semibold leading-none tracking-[-1.1px]">{value ?? '—'}</strong>
    <span className={`mt-1 block text-[10px] max-[700px]:text-[9px] ${emphasis ? 'text-neutral-300' : 'text-neutral-400'}`}>{note}</span>
  </article>
}

function EmptyPanel({ title, children }) {
  return <div className="flex min-h-[92px] items-start gap-[13px] rounded-[10px] border border-dashed border-neutral-300 bg-white p-[18px] max-[700px]:min-h-[76px] max-[700px]:p-[14px]">
    <span className="grid h-[29px] w-[29px] shrink-0 place-items-center rounded-lg bg-neutral-100 text-xl text-neutral-500">⌁</span>
    <div><strong className="text-[11px] font-semibold">{title}</strong><p className="mt-[5px] max-w-[300px] text-[10px] leading-relaxed text-neutral-400">{children}</p></div>
  </div>
}

export default function AdminOverview({ overview, registrations, reports, busy, onNavigate }) {
  const users = registrations?.latest ?? []
  const total = overview?.totalUsers || 0
  const regularUsers = Math.max(0, total - (overview?.admins || 0) - (overview?.moderators || 0))
  const roles = [
    { label: 'Regular users', value: regularUsers, dot: 'bg-neutral-900' },
    { label: 'Moderators', value: overview?.moderators || 0, dot: 'bg-neutral-500' },
    { label: 'Admins', value: overview?.admins || 0, dot: 'bg-neutral-300' },
  ]
  return <div className="grid gap-[27px] max-[700px]:gap-[21px]">
    <section className="grid grid-cols-[minmax(215px,26%)_1fr] gap-4 max-[900px]:grid-cols-1" aria-label="Community metrics">
      <div className="grid gap-3 max-[900px]:grid-cols-2 max-[450px]:grid-cols-1">
        <MetricCard label="Total users" value={overview?.totalUsers} note="Registered accounts" icon="♙" emphasis />
        <MetricCard label="Active users" value={overview?.activeUsers} note="Accounts in good standing" icon="↗" />
        <MetricCard label="Courses" value={overview?.totalCourses} note="Published learning spaces" icon="▤" />
        <MetricCard label="Reports" value={overview?.totalReports} note="All submitted reports" icon="⚑" />
      </div>
      <RegistrationChart data={registrations} />
    </section>

    <section className="-mb-[15px] flex items-center justify-between gap-3 max-[420px]:items-start"><div><h2 className="m-0 text-base font-semibold tracking-tight max-[700px]:text-sm">Community overview</h2><p className="mt-[5px] text-[11px] text-neutral-400 max-[700px]:max-w-[250px] max-[700px]:text-[10px] max-[700px]:leading-relaxed">Live totals from your LearnHub workspace.</p></div><button className={textButtonClass} onClick={() => onNavigate('Users')}>Manage users <span className="ml-1">→</span></button></section>
    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)] gap-[13px] max-[1100px]:grid-cols-1">
      <article className={`${panelClass} min-h-[225px]`}>
        <div className={headingClass}><div><h3 className={headingTitleClass}>Access roles</h3><p className={headingSubClass}>Members by workspace permission level</p></div><span className={iconClass}>◉</span></div>
        <div className="mb-3 mt-6 flex items-baseline gap-2"><strong className="text-[25px] font-semibold tracking-tight">{overview?.totalUsers ?? '—'}</strong><span className="text-[10px] text-neutral-400">Total accounts</span></div>
        <div className="flex h-2 w-full gap-[3px] overflow-hidden rounded-full bg-neutral-100" aria-label="Workspace permission levels"><span className="h-full min-w-0 rounded-full bg-neutral-900" style={{ width: `${total ? (regularUsers / total) * 100 : 0}%` }} /><span className="h-full min-w-0 rounded-full bg-neutral-500" style={{ width: `${total ? ((overview?.moderators || 0) / total) * 100 : 0}%` }} /><span className="h-full min-w-0 rounded-full bg-neutral-300" style={{ width: `${total ? ((overview?.admins || 0) / total) * 100 : 0}%` }} /></div>
        <div className="mt-5 grid grid-cols-2 gap-x-[22px] gap-y-[15px] max-[700px]:gap-y-[13px]">{roles.map((item) => <div key={item.label} className="flex items-center gap-[7px] text-[10px] text-neutral-500"><i className={`h-[7px] w-[7px] rounded-full ${item.dot}`} /><span>{item.label}</span><strong className="ml-auto text-[11px] text-neutral-800">{item.value}</strong></div>)}</div>
      </article>
      <article className={`${panelClass} flex min-h-[240px] flex-col`}>
        <div className={headingClass}><div><h3 className={headingTitleClass}>Access & safety</h3><p className={headingSubClass}>Account status snapshot</p></div><span className={iconClass}>⌑</span></div>
        <div className="mt-3 flex items-center justify-between border-b border-neutral-100 py-3.5 text-[11px] text-neutral-600"><div className="flex items-center gap-2"><span className="h-[7px] w-[7px] rounded-full bg-neutral-900" />Active accounts</div><strong className="text-[13px] text-neutral-900">{overview?.activeUsers ?? '—'}</strong></div>
        <div className="flex items-center justify-between border-b border-neutral-100 py-3.5 text-[11px] text-neutral-600"><div className="flex items-center gap-2"><span className="h-[7px] w-[7px] rounded-full bg-neutral-500" />Banned accounts</div><strong className="text-[13px] text-neutral-900">{overview?.bannedUsers ?? '—'}</strong></div>
        <div className="flex items-center justify-between border-b border-neutral-100 py-3.5 text-[11px] text-neutral-600"><div className="flex items-center gap-2"><span className="h-[7px] w-[7px] rounded-full bg-neutral-300" />Pending reports</div><strong className="text-[13px] text-neutral-900">{reports.length || 0}</strong></div>
        <button className={`${textButtonClass} mt-auto self-start pt-4`} onClick={() => onNavigate('Reports')}>Open report queue <span className="ml-1">→</span></button>
      </article>
    </div>
  </div>
}
