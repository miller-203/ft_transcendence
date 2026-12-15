import { useCallback, useEffect, useRef, useState } from 'react'
import useAuth from '../../hooks/useAuth'
import { adminRequest } from '../../api/admin'
import UserDialog from '../../components/features/admin/UserDialog'
import UsersSection from '../../components/features/admin/UsersSection'
import AdminOverview from '../../components/features/admin/AdminOverview'
import ConfirmationDialog from '../../components/features/admin/ConfirmationDialog'

const pageSize = 10
const tabs = [
  { label: 'Overview', icon: '◫' },
  { label: 'Users', icon: '♙' },
  { label: 'Courses', icon: '▤' },
  { label: 'Reports', icon: '⚑' },
]
const tableHeadClass = 'whitespace-nowrap px-4 py-3 text-[11px] font-bold uppercase tracking-[.09em] text-admin-muted'
const tableCellClass = 'border-t border-admin-mist px-4 py-3.5 align-middle text-xs text-admin-ink'
const buttonClass = 'disabled:cursor-not-allowed disabled:opacity-50 min-h-[35px] cursor-pointer rounded-lg border border-admin-line bg-white px-3 text-[11px] font-semibold text-admin-navy transition hover:border-admin-line hover:bg-admin-canvas'
const smallButtonClass = `${buttonClass} min-h-[27px] px-2 text-[11px]`

function dateLabel(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}

function StatusBadge({ children }) {
  const value = String(children || '—')
  const tone = ['ACTIVE', 'REVIEWED'].includes(value) ? 'bg-admin-mist text-admin-navy' : ['BANNED', 'DISMISSED'].includes(value) ? 'bg-red-100 text-red-800' : value === 'PENDING' ? 'bg-admin-tint text-admin-accent' : 'bg-admin-mist text-admin-accent'
  return <span className={`inline-flex w-max items-center rounded-full px-2 py-[5px] text-[11px] font-bold ${tone}`}>{value}</span>
}

function DataTable({ children, headers, minWidth = '680px', empty, busy }) {
  return <div className="overflow-hidden rounded-[10px] border border-admin-line bg-white">
    <div className="overflow-x-auto"><table className="w-full border-collapse text-left" style={{ minWidth }}>
      <thead className="bg-admin-mist"><tr>{headers.map((heading) => <th key={heading} className={tableHeadClass}>{heading}</th>)}</tr></thead>
      <tbody className="[&_tr]:transition-colors [&_tr:hover]:bg-admin-canvas [&_td]:border-t [&_td]:border-admin-mist [&_td]:px-4 [&_td]:py-3.5 [&_td]:align-middle [&_td]:text-xs [&_td]:text-admin-ink [&_td_strong]:font-semibold [&_td_strong]:text-admin-navy [&_td_small]:mt-1 [&_td_small]:block [&_td_small]:max-w-[250px] [&_td_small]:text-[11px] [&_td_small]:leading-relaxed [&_td_small]:text-admin-muted">{children}</tbody>
    </table></div>
    {empty && !busy && <div className="px-4 py-[38px] text-center text-xs text-admin-muted">{empty}</div>}
  </div>
}

export default function AdminPage({ navigate }) {
  const { user } = useAuth()
  const [tab, setTab] = useState(() => window.history.state?.adminTab === 'Users' ? 'Users' : 'Overview')
  const [overview, setOverview] = useState(null)
  const [logins, setLogins] = useState(null)
  const [latestReports, setLatestReports] = useState([])
  const [rows, setRows] = useState([])
  const [hasNext, setHasNext] = useState(false)
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(null)
  const [userDialog, setUserDialog] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const allowed = user.role === 'ADMIN' || user.role === 'MODERATOR'
  const isAdmin = user.role === 'ADMIN'

  const requestId = useRef(0)
  const load = useCallback(async (silent = false) => {
    if (!allowed) return
    const id = ++requestId.current
    if (!silent) {
      setRows([])
      setHasNext(false)
      setBusy(true)
      setError('')
    }
    try {
      if (tab === 'Overview') {
        const [summary, recent, reports] = await Promise.all([
          adminRequest('/overview'),
          adminRequest("/logins"),
          adminRequest(`/reports?page=1&pageSize=${pageSize}`),
        ])
        if (id !== requestId.current) return
        setOverview(summary)
        setLogins(recent)
        setLatestReports(Array.isArray(reports) ? reports.filter((report) => report.status === 'PENDING').slice(0, 4) : [])
      } else {
        const data = await adminRequest(`/${tab.toLowerCase()}?page=${page}&pageSize=${pageSize}&pagination=true`)
        if (id !== requestId.current) return
        if (!data.rows.length && page > 1) {
          setPage(page - 1)
          return
        }
        setRows(data.rows)
        setHasNext(data.hasNext)
      }
    } catch (err) {
      if (!silent && id === requestId.current) setError(err.message)
    } finally {
      if (id === requestId.current) setBusy(false)
    }
  }, [allowed, page, tab])

  useEffect(() => {
    requestId.current++
    const task = window.setTimeout(load, 0)
    return () => {
      window.clearTimeout(task)
    }
  }, [load])

  useEffect(() => {
    if (!allowed || busy || (tab !== 'Users' && tab !== 'Overview')) return
    const timer = window.setInterval(() => {
      if (!document.hidden) load(true)
    }, 30000)
    return () => window.clearInterval(timer)
  }, [allowed, busy, load, tab])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function mutate(path, method, payload, success) {
    setNotice(null)
    setError('')
    try {
      await adminRequest(path, { method, ...(payload ? { body: JSON.stringify(payload) } : {}) })
      setNotice({ message: success })
      await load()
    } catch (err) { setNotice({ message: err.message, failed: true }) }
  }

  async function openEditor(id) {
    try {
      setUserDialog(await adminRequest(`/users/${id}`))
    } catch (err) {
      setNotice({ message: err.message, failed: true })
    }
  }

  async function saveUser(payload) {
    const { id } = userDialog
    await adminRequest(id ? `/users/${id}` : '/users', {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    })
    setUserDialog(null)
    setNotice({ message: id ? 'User updated successfully.' : 'User created successfully.' })
    if (!id && page !== 1) setPage(1)
    else await load()
  }

  function changeTab(next) {
    if (tab === next) return
    window.history.replaceState({ ...window.history.state, adminTab: next }, '')
    setRows([])
    setHasNext(false)
    setTab(next)
    setPage(1)
    setNotice(null)
  }
  function askToConfirm(action) { setPendingAction(action) }

  if (!allowed) return <main className="admin-dashboard grid min-h-[calc(100svh-72px)] place-items-center bg-admin-canvas p-6">
    <section className="w-full max-w-[420px] rounded-[13px] border border-admin-line bg-white p-9 text-center">
      <span className="text-[11px] font-bold tracking-[.14em] text-admin-muted">LEARNHUB · ADMIN</span>
      <h1 className="mb-2 mt-3 text-2xl font-semibold tracking-tight">Access restricted</h1>
      <p className="mb-[22px] text-[13px] leading-relaxed text-admin-ink">This workspace is available to administrators and moderators.</p>
      <button className={`${buttonClass} border-admin-blue bg-admin-blue text-white hover:border-blue-700 hover:bg-blue-700`} onClick={() => navigate('/dashboard')}>Back to dashboard</button>
    </section>
  </main>

  return <main className="admin-dashboard grid min-h-[calc(100svh-72px)] grid-cols-[248px_minmax(0,1fr)] bg-admin-canvas text-admin-navy max-[1100px]:grid-cols-[210px_minmax(0,1fr)] max-[700px]:block">
    <aside className="sticky top-[72px] flex h-[calc(100svh-72px)] flex-col border-r border-admin-panel bg-admin-navy px-[18px] py-[30px] pb-[18px] max-[1100px]:px-[13px] max-[700px]:z-10 max-[700px]:h-auto max-[700px]:w-full max-[700px]:border-b max-[700px]:border-r-0 max-[700px]:px-[14px] max-[700px]:py-2.5">
      <div className="mb-3 px-3 text-[11px] font-bold tracking-[.14em] text-admin-sky max-[700px]:hidden">WORKSPACE</div>
      <nav className="grid gap-[5px] max-[700px]:grid-cols-4 max-[700px]:gap-1" aria-label="Admin sections">
        {tabs.map(({ label, icon }) => <button key={label} onClick={() => changeTab(label)} aria-current={tab === label ? 'page' : undefined} className={`flex min-h-[45px] w-full cursor-pointer items-center gap-3 rounded-lg border-0 px-3 text-left text-[13px] font-semibold transition max-[700px]:min-h-[38px] max-[700px]:w-auto max-[700px]:shrink-0 max-[700px]:gap-[7px] max-[700px]:justify-center max-[700px]:px-0 max-[700px]:text-[11px] ${tab === label ? 'bg-admin-blue text-white hover:bg-blue-700' : 'bg-transparent text-admin-mist hover:bg-admin-panel'}`}>
          <span className="w-5 text-center text-[17px] max-[700px]:hidden">{icon}</span>{label}
          {label === 'Reports' && overview?.totalReports > 0 && <span className={`ml-auto min-w-[21px] rounded-full px-1.5 py-[3px] text-center text-[11px] max-[700px]:hidden ${tab === label ? 'bg-admin-navy text-white' : 'bg-admin-panel text-admin-sky'}`}>{overview.totalReports}</span>}
        </button>)}
      </nav>
    </aside>

    <section className="min-w-0">
      <header className="flex h-[68px] items-center justify-between border-b border-admin-line bg-white px-[clamp(22px,4vw,58px)] max-[700px]:h-[55px] max-[700px]:px-[17px]">
        <div className="flex items-center gap-2.5 text-xs text-admin-muted"><span>Workspace</span><span>/</span><strong className="font-semibold text-admin-navy">{tab}</strong></div>
        <div className="flex items-center gap-[11px] max-[700px]:gap-0"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-admin-line bg-admin-mist text-[13px] font-bold text-admin-navy">{(user.username || user.email || 'A').slice(0, 1).toUpperCase()}</div><div className="grid min-w-0 gap-[3px] max-[700px]:hidden"><strong className="truncate text-xs text-admin-navy">{user.username || user.email}</strong><span className="text-[11px] capitalize text-admin-muted">{user.role.toLowerCase()}</span></div></div>
      </header>
      <div className="mx-auto max-w-[1500px] px-[clamp(22px,4vw,58px)] pb-[60px] pt-9 max-[700px]:px-4 max-[700px]:pb-10 max-[700px]:pt-[25px]">
        <header className="mb-[27px] flex items-end justify-between gap-4 max-[700px]:mb-5 max-[700px]:items-start max-[420px]:block">
          <div><span className="text-[11px] font-bold tracking-[.14em] text-admin-accent">LEARNHUB ADMINISTRATION</span><h1 className="mb-[5px] mt-2 text-[clamp(27px,3vw,36px)] font-semibold tracking-tight max-[700px]:text-[27px]">{tab === 'Overview' ? 'Dashboard overview' : tab}</h1><p className="m-0 text-[13px] text-admin-ink max-[700px]:max-w-[290px] max-[700px]:text-[11px] max-[700px]:leading-relaxed">{tab === 'Overview' ? 'Here’s what’s happening across your learning community.' : tab === 'Users' ? 'Manage accounts, roles, and access.' : tab === 'Courses' ? 'Keep course information up to date.' : 'Review and resolve community reports.'}</p></div>
          {tab === 'Overview' ? <div className="mt-5 flex items-center gap-2 rounded-lg border border-admin-line bg-white px-3 py-[9px] text-[11px] font-semibold text-admin-muted max-[700px]:px-2 max-[700px]:py-2 max-[700px]:text-[11px] max-[420px]:mt-[13px]">◷ <span>All time</span></div> : <span className="flex items-center gap-2 rounded-lg border border-admin-line bg-white px-3 py-[9px] text-[11px] font-semibold text-admin-muted">Page {page}</span>}
        </header>
        {error && <div role="alert" className="mb-4 flex justify-between gap-3 rounded-lg border border-red-200 bg-red-100 px-[15px] py-3 text-[13px] text-red-800"><span>{error}</span><button className="cursor-pointer border-0 bg-transparent font-bold" onClick={() => load()}>Retry</button></div>}
        {notice && <div role={notice.failed ? 'alert' : 'status'} className={`mb-4 rounded-lg border px-[15px] py-3 text-[13px] ${notice.failed ? 'border-red-200 bg-red-100 text-red-800' : 'border-blue-200 bg-admin-mist text-admin-navy'}`}>{notice.message}</div>}
        {busy && <div className="mb-3 flex items-center gap-2 text-xs text-admin-ink"><span className="h-[13px] w-[13px] animate-spin rounded-full border-2 border-admin-line border-t-admin-blue" /> Loading {tab.toLowerCase()}…</div>}

        {tab === 'Overview' && <AdminOverview overview={overview} logins={logins} reports={latestReports} onNavigate={changeTab} />}
        {tab === 'Users' && <UsersSection onProfile={(id) => navigate(`/profile/${id}`)} rows={rows} currentUserId={user.id} isAdmin={isAdmin} busy={busy} onCreate={() => setUserDialog({})} onEdit={openEditor} onUpdate={(row, changes, success) => mutate(`/users/${row.id}`, 'PATCH', changes, success)} onDelete={(row) => askToConfirm({ title: 'Delete user?', message: `Delete @${row.username}? This removes their account, friendships, reports involving them, and any courses they teach, including lessons and student progress. This cannot be undone.`, confirmLabel: 'Delete user', onConfirm: () => mutate(`/users/${row.id}`, 'DELETE', null, 'User deleted.') })} />}
        {tab === 'Courses' && <DataTable headers={['Course', 'Level', 'Teacher', 'Created', 'Actions']} minWidth="760px" busy={busy} empty="No courses found on this page.">{rows.map((row) => <tr key={row.id}><td className={tableCellClass}><strong className="font-semibold text-admin-navy">{row.title}</strong></td><td className={tableCellClass}><StatusBadge>{row.level}</StatusBadge></td><td className={tableCellClass}>@{row.teacher?.username || '—'}</td><td className={tableCellClass}>{dateLabel(row.createdAt)}</td><td className={tableCellClass}><div className="flex flex-wrap gap-[5px]"><button className={smallButtonClass} onClick={() => { const title = window.prompt('Course title', row.title); if (title?.trim()) mutate(`/courses/${row.id}`, 'PATCH', { title: title.trim() }, 'Course updated.') }}>Rename</button><button className={smallButtonClass} onClick={() => { const level = window.prompt('Course level: beginner, intermediate, or advanced', row.level); if (level) mutate(`/courses/${row.id}`, 'PATCH', { level }, 'Course level updated.') }}>Set level</button>{isAdmin && <button className={`${smallButtonClass} border-red-200! bg-red-50! text-red-800! hover:bg-red-100!`} onClick={() => askToConfirm({ title: 'Delete course?', message: `Delete “${row.title}”? This will also remove its lessons. This cannot be undone.`, confirmLabel: 'Delete course', onConfirm: () => mutate(`/courses/${row.id}`, 'DELETE', null, 'Course deleted.') })}>Delete</button>}</div></td></tr>)}</DataTable>}
        {tab === 'Reports' && <DataTable headers={['Report', 'Reporter', 'Reported user', 'Status', 'Received', 'Review']} minWidth="820px" busy={busy} empty="No reports found on this page.">{rows.map((row) => <tr key={row.id}><td className={`${tableCellClass} max-w-xs align-top`}><strong className="font-semibold text-admin-navy">{row.reason}</strong><small className="mt-1 block max-w-[250px] text-[11px] leading-relaxed text-admin-muted">{row.details || 'No additional details.'}</small></td><td className={tableCellClass}>@{row.reporter?.username || '—'}</td><td className={`${tableCellClass} align-top`}><strong className="font-semibold text-admin-navy">@{row.reportedUser?.username || '—'}</strong></td><td className={`${tableCellClass} align-top`}><StatusBadge>{row.status}</StatusBadge></td><td className={`${tableCellClass} align-top`}>{dateLabel(row.createdAt)}</td><td className={`${tableCellClass} align-top`}><select aria-label={`Update report ${row.id}`} value={row.status} onChange={(event) => mutate(`/reports/${row.id}`, 'PATCH', { status: event.target.value }, 'Report status updated.')} className="rounded-md border border-admin-line bg-white px-[9px] py-[7px] text-[11px] text-admin-navy outline-none focus:border-admin-blue"><option value="PENDING">Pending</option><option value="REVIEWED">Reviewed</option><option value="DISMISSED">Dismissed</option></select></td></tr>)}</DataTable>}
        {tab !== 'Overview' && <div className="mt-[14px] flex items-center justify-end gap-2.5"><button disabled={page <= 1 || busy} onClick={() => setPage((value) => value - 1)} className={buttonClass}>← Previous</button><span className="text-[11px] text-admin-ink">Page {page}</span><button disabled={!hasNext || busy} onClick={() => setPage((value) => value + 1)} className={buttonClass}>Next →</button></div>}
      </div>
    </section>
    {userDialog && <UserDialog canChangeType={isAdmin} key={userDialog.id || 'create'} user={userDialog} onClose={() => setUserDialog(null)} onSave={saveUser} />}
    {pendingAction && <ConfirmationDialog {...pendingAction} onClose={() => setPendingAction(null)} onConfirm={async () => { await pendingAction.onConfirm(); setPendingAction(null) }} />}
  </main>
}
