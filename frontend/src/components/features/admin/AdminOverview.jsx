const panelClass = 'min-w-0 rounded-[11px] border border-neutral-200 bg-white p-[21px] transition hover:shadow-lg max-[700px]:p-4'
const headingClass = 'flex items-start justify-between gap-3'
const headingTitleClass = 'm-0 text-[13px] font-semibold'
const headingSubClass = 'mt-[5px] text-[10px] text-neutral-400'
const iconClass = 'grid h-[30px] w-[30px] place-items-center rounded-lg bg-neutral-100 text-[15px] text-neutral-600'
const textButtonClass = 'cursor-pointer border-0 bg-transparent text-[11px] font-semibold text-neutral-700 hover:text-neutral-400'
const avatarClass = 'grid h-[31px] w-[31px] shrink-0 place-items-center rounded-full border border-neutral-200 bg-neutral-100 text-[11px] font-bold text-neutral-800'

function MetricCard({ label, value, note, icon, emphasis = false }) {
  return <article className={`min-h-[150px] rounded-[11px] border p-5 transition hover:shadow-lg max-[700px]:min-h-[127px] max-[700px]:p-[14px] ${emphasis ? 'border-neutral-950 bg-neutral-950 text-white' : 'border-neutral-200 bg-white text-neutral-950'}`}>
    <div className={`flex items-center justify-between text-xs font-medium max-[700px]:text-[10px] ${emphasis ? 'text-neutral-300' : 'text-neutral-500'}`}><span>{label}</span><span className={`grid h-[31px] w-[31px] place-items-center rounded-lg border text-base max-[700px]:h-[26px] max-[700px]:w-[26px] max-[700px]:text-[13px] ${emphasis ? 'border-neutral-700 text-white' : 'border-neutral-200 text-neutral-800'}`}>{icon}</span></div>
    <strong className="mt-[18px] block text-[31px] font-semibold leading-none tracking-[-1.1px] max-[700px]:mt-[17px] max-[700px]:text-[27px]">{value ?? '—'}</strong>
    <span className={`mt-2.5 block text-[10px] max-[700px]:text-[9px] ${emphasis ? 'text-neutral-300' : 'text-neutral-400'}`}>{note}</span>
  </article>
}

function EmptyPanel({ title, children }) {
  return <div className="flex min-h-[92px] items-start gap-[13px] rounded-[10px] border border-dashed border-neutral-300 bg-white p-[18px] max-[700px]:min-h-[76px] max-[700px]:p-[14px]">
    <span className="grid h-[29px] w-[29px] shrink-0 place-items-center rounded-lg bg-neutral-100 text-xl text-neutral-500">⌁</span>
    <div><strong className="text-[11px] font-semibold">{title}</strong><p className="mt-[5px] max-w-[300px] text-[10px] leading-relaxed text-neutral-400">{children}</p></div>
  </div>
}

export default function AdminOverview({ overview, users, reports, busy, onNavigate }) {
  const total = overview?.totalUsers || 0
  const regularUsers = Math.max(0, total - (overview?.admins || 0) - (overview?.moderators || 0))
  const roles = [
    { label: 'Regular users', value: regularUsers, dot: 'bg-neutral-900' },
    { label: 'Moderators', value: overview?.moderators || 0, dot: 'bg-neutral-500' },
    { label: 'Admins', value: overview?.admins || 0, dot: 'bg-neutral-300' },
  ]
  return <div className="grid gap-[27px] max-[700px]:gap-[21px]">
    <section className="grid grid-cols-4 gap-[13px] max-[1100px]:grid-cols-2 max-[700px]:gap-[9px]" aria-label="Community metrics">
      <MetricCard label="Total users" value={overview?.totalUsers} note="Registered accounts" icon="♙" emphasis />
      <MetricCard label="Active users" value={overview?.activeUsers} note="Accounts in good standing" icon="↗" />
      <MetricCard label="Courses" value={overview?.totalCourses} note="Published learning spaces" icon="▤" />
      <MetricCard label="Reports" value={overview?.totalReports} note="All submitted reports" icon="⚑" />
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

    <section className="-mb-[15px] mt-0 flex items-center justify-between gap-3 max-[420px]:items-start"><div><h2 className="m-0 text-base font-semibold tracking-tight max-[700px]:text-sm">Activity & engagement</h2><p className="mt-[5px] text-[11px] text-neutral-400 max-[700px]:max-w-[250px] max-[700px]:text-[10px] max-[700px]:leading-relaxed">Analytics will appear here as the platform begins collecting them.</p></div><span className="mt-0.5 rounded border border-neutral-200 px-2 py-1.5 text-[8px] font-bold tracking-[.1em] text-neutral-400 max-[700px]:text-[7px]">DATA NOT AVAILABLE</span></section>
    <div className="grid grid-cols-2 gap-[13px] max-[700px]:grid-cols-1 max-[700px]:gap-2">
      <EmptyPanel title="User activity">Daily, weekly, and monthly active-user history is not currently tracked.</EmptyPanel>
      <EmptyPanel title="Engagement & retention">Sessions, return visits, and churn data are not currently collected.</EmptyPanel>
    </div>

    <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(280px,.85fr)] gap-[13px] max-[1100px]:grid-cols-1">
      <article className={`${panelClass} flex min-h-[285px] flex-col`}>
        <div className={headingClass}><div><h3 className={headingTitleClass}>Latest registrations</h3><p className={headingSubClass}>The newest accounts in your community</p></div><button className="h-[29px] w-[29px] cursor-pointer rounded-lg border border-neutral-200 bg-white text-neutral-600" aria-label="View all users" onClick={() => onNavigate('Users')}>↗</button></div>
        {users.length ? <ul className="mt-[14px] list-none p-0">{users.map((person) => <li key={person.id} className="flex items-center gap-2.5 border-t border-neutral-100 py-2.5"><div className={avatarClass}>{(person.username || 'U').slice(0, 1).toUpperCase()}</div><div className="grid min-w-0 gap-1"><strong className="truncate text-[11px] text-neutral-700">{person.username}</strong><span className="text-[9px] capitalize text-neutral-400">{person.type || person.role}</span></div><time className="ml-auto whitespace-nowrap text-[9px] text-neutral-400">{person.createdAt ? new Date(person.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}</time></li>)}</ul> : <div className="mt-1 py-7 text-center text-[10px] text-neutral-400">{busy ? 'Loading registrations…' : 'No registrations to show.'}</div>}
      </article>
      <article className={`${panelClass} flex min-h-[285px] flex-col`}>
        <div className={headingClass}><div><h3 className={headingTitleClass}>Needs your attention</h3><p className={headingSubClass}>Reports waiting for moderation</p></div><span className="grid h-[25px] min-w-[25px] place-items-center rounded-full bg-neutral-100 text-[10px] font-bold text-neutral-700">{reports.length}</span></div>
        {reports.length ? <ul className="mt-[14px] list-none p-0">{reports.map((report) => <li key={report.id} className="flex items-center gap-[9px] border-t border-neutral-100 py-2.5"><div className="grid h-[27px] w-[27px] shrink-0 place-items-center rounded-lg bg-neutral-100 font-bold text-neutral-600">!</div><div className="grid min-w-0 flex-1 gap-1"><strong className="truncate text-[11px] text-neutral-700">{report.reason}</strong><span className="text-[9px] text-neutral-400">@{report.reportedUser?.username || 'Unknown user'} · {report.createdAt ? new Date(report.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}</span></div><span className="inline-flex w-max items-center rounded-full bg-amber-50 px-2 py-[5px] text-[9px] font-bold text-amber-900">PENDING</span></li>)}</ul> : <div className="my-auto flex items-center gap-3 py-5"><span className="grid h-[31px] w-[31px] place-items-center rounded-full bg-neutral-100 text-neutral-800">✓</span><div><strong className="text-[11px]">All caught up</strong><p className="mt-1 text-[10px] text-neutral-400">No pending reports need review.</p></div></div>}
        <button className={`${textButtonClass} mt-auto self-start pt-4`} onClick={() => onNavigate('Reports')}>Go to reports <span className="ml-1">→</span></button>
      </article>
    </div>
  </div>
}
