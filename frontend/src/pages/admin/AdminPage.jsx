import { useCallback, useEffect, useState } from 'react'
import useAuth from '../../hooks/useAuth'
import { API_URL } from '../../config/env'

const pageSize = 10
const tabs = ['Overview', 'Users', 'Courses', 'Reports']

async function adminRequest(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}/api/admin${path}`, {
      credentials: 'include',
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const data = await response.json().catch(() => ({}))

  if (!response.ok) throw new Error(data.error || data.message || 'Unable to complete this action.')
  return data
}

function dateLabel(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}

function StatCard({ label, value, accent }) {
  return <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-slate-500">{label}</p><p className={`mt-3 text-3xl font-bold tracking-tight ${accent || 'text-slate-900'}`}>{value ?? '—'}</p></article>
}

function Pill({ children }) {
  const tone = children === 'ACTIVE' || children === 'REVIEWED' ? 'bg-emerald-50 text-emerald-700' : children === 'BANNED' || children === 'DISMISSED' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{children || '—'}</span>
}

export default function AdminPage({ navigate }) {
  const { user, signOut } = useAuth()
  const [tab, setTab] = useState('Overview')
  const [overview, setOverview] = useState(null)
  const [rows, setRows] = useState([])
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const allowed = user.role === 'ADMIN' || user.role === 'MODERATOR'
  const isAdmin = user.role === 'ADMIN'

  const load = useCallback(async () => {
    if (!allowed) return
    setBusy(true)
    setError('')
    try {
      if (tab === 'Overview') setOverview(await adminRequest('/overview'))
      else {
        const resource = tab.toLowerCase()
        const data = await adminRequest(`/${resource}?page=${page}&pageSize=${pageSize}`)
        console.log('load', data)
        setRows(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }, [allowed, page, tab])

  useEffect(() => { load() }, [load])

  async function mutate(path, method, payload, success) {
    setNotice('')
    setError('')
    try {
      console.log('mutate', path, method, payload)
      await adminRequest(path, { method, ...(payload ? { body: JSON.stringify(payload) } : {}) })
      setNotice(success)
      await load()
      if (tab === 'Overview') setOverview(await adminRequest('/overview'))
    } catch (err) { setError(err.message) }
  }

  function changeTab(next) { setTab(next); setPage(1); setNotice('') }
  function logout() {
    fetch(`${API_URL}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => { })
    signOut()
    navigate('/login', { replace: true })
  }

  if (!allowed) return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><section className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"><p className="text-xs font-extrabold tracking-[.16em] text-violet-700">LEARNHUB ADMIN</p><h1 className="mt-3 text-2xl font-bold text-slate-900">Access restricted</h1><p className="mt-2 text-sm leading-6 text-slate-500">This workspace is available to administrators and moderators.</p><button onClick={() => navigate('/dashboard')} className="mt-6 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-bold text-white">Back to dashboard</button></section></main>

  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-64 flex-col border-r border-slate-200 bg-white px-5 py-6 lg:flex">
      <a href="/dashboard" onClick={(e) => { e.preventDefault(); navigate('/dashboard') }} className="text-xl font-extrabold tracking-tight text-violet-950">LearnHub<span className="text-violet-600">.</span></a>
      <p className="mb-3 mt-10 px-3 text-[10px] font-extrabold tracking-[.18em] text-slate-400">WORKSPACE</p>
      <nav className="space-y-1">{tabs.map((item) => <button key={item} onClick={() => changeTab(item)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${tab === item ? 'bg-violet-50 text-violet-800' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}><span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-xs font-extrabold shadow-sm">{item === 'Overview' ? '⌂' : item[0]}</span>{item}</button>)}</nav>
      <div className="mt-auto rounded-2xl bg-violet-950 p-4 text-white"><p className="text-xs font-bold text-violet-200">SIGNED IN AS</p><p className="mt-2 truncate text-sm font-bold">{user.username || user.email}</p><p className="mt-1 text-xs text-violet-300">{user.role}</p></div>
    </aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-[5] flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
        <div className="flex items-center gap-3"><span className="text-lg font-extrabold tracking-tight text-violet-950 lg:hidden">LearnHub.</span><span className="hidden h-5 w-px bg-slate-200 lg:block" /><span className="text-sm font-semibold text-slate-500">Admin workspace</span></div>
        <div className="flex items-center gap-3"><span className="hidden text-sm font-semibold text-slate-600 sm:inline">{user.username || 'Administrator'}</span><button onClick={logout} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50">Sign out</button></div>
      </header>
      <div className="border-b border-slate-200 bg-white px-4 py-2 lg:hidden"><nav className="flex gap-2 overflow-x-auto">{tabs.map((item) => <button key={item} onClick={() => changeTab(item)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${tab === item ? 'bg-violet-100 text-violet-800' : 'text-slate-500'}`}>{item}</button>)}</nav></div>
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-extrabold tracking-[.16em] text-violet-700">CONTROL CENTER</p><h1 className="mt-2 text-3xl font-bold tracking-tight">{tab}</h1><p className="mt-1 text-sm text-slate-500">Manage your learning community and content.</p></div>{tab !== 'Overview' && <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm">Page {page}</span>}</div>
        {error && <div role="alert" className="mb-5 flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><span>{error}</span><button className="font-bold" onClick={load}>Retry</button></div>}
        {notice && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</div>}
        {busy && <p className="mb-4 text-sm text-slate-400">Loading {tab.toLowerCase()}…</p>}
        {tab === 'Overview' && <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard label="Total users" value={overview?.totalUsers} /><StatCard label="Courses" value={overview?.totalCourses} /><StatCard label="Reports" value={overview?.totalReports} /><StatCard label="Active users" value={overview?.activeUsers} accent="text-emerald-700" /></div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Community</h2><div className="mt-5 grid grid-cols-2 gap-4"><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">Students</p><p className="mt-2 text-2xl font-bold">{overview?.students ?? '—'}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold text-slate-500">Teachers</p><p className="mt-2 text-2xl font-bold">{overview?.teachers ?? '—'}</p></div></div></article><article className="rounded-2xl border border-slate-200 bg-white p-6"><h2 className="font-bold">Access & safety</h2><div className="mt-5 flex flex-wrap gap-3"><div className="rounded-xl bg-violet-50 px-4 py-3"><p className="text-xs text-violet-700">Admins</p><p className="mt-1 text-xl font-bold">{overview?.admins ?? '—'}</p></div><div className="rounded-xl bg-blue-50 px-4 py-3"><p className="text-xs text-blue-700">Moderators</p><p className="mt-1 text-xl font-bold">{overview?.moderators ?? '—'}</p></div><div className="rounded-xl bg-rose-50 px-4 py-3"><p className="text-xs text-rose-700">Banned users</p><p className="mt-1 text-xl font-bold">{overview?.bannedUsers ?? '—'}</p></div></div><button onClick={() => changeTab('Reports')} className="mt-5 text-sm font-bold text-violet-700 hover:underline">Review reports →</button></article></div>
        </>}
        {tab === 'Users' && <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-4">User</th><th className="px-5 py-4">Type</th><th className="px-5 py-4">Role</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Joined</th><th className="px-5 py-4">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={row.id} className="hover:bg-slate-50/70"><td className="px-5 py-4"><p className="font-bold">@{row.username}</p></td><td className="px-5 py-4 text-slate-600">{row.type || '—'}</td><td className="px-5 py-4"><Pill>{row.role}</Pill></td><td className="px-5 py-4"><Pill>{row.status}</Pill></td><td className="px-5 py-4 text-slate-500">{dateLabel(row.createdAt)}</td><td className="px-5 py-4"><div className="flex gap-2">{row.role !== 'ADMIN' && row.id !== user.id && <><button onClick={() => mutate(`/users/${row.id}`, 'PATCH', { status: row.status === 'BANNED' ? 'ACTIVE' : 'BANNED' }, 'User status updated.')} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-50">{row.status === 'BANNED' ? 'Unban' : 'Ban'}</button>{isAdmin && <button onClick={() => mutate(`/users/${row.id}`, 'PATCH', { role: row.role === 'MODERATOR' ? 'USER' : 'MODERATOR' }, 'User role updated.')} className="rounded-lg border border-violet-200 px-2.5 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-50">{row.role === 'MODERATOR' ? 'Remove mod' : 'Make mod'}</button>}{isAdmin && <button onClick={() => window.confirm(`Delete @${row.username}? This cannot be undone.`) && mutate(`/users/${row.id}`, 'DELETE', null, 'User deleted.')} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50">Delete</button>}{isAdmin && <button onClick={() => mutate(`/users`, 'POST', null, 'User created.')} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50">Create</button>}</>}</div></td></tr>)}</tbody></table>{rows.length === 0 && !busy && <p className="p-10 text-center text-sm text-slate-400">No users found on this page.</p>}</div></div>}
        {tab === 'Courses' && <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-4">Course</th><th className="px-5 py-4">Level</th><th className="px-5 py-4">Teacher</th><th className="px-5 py-4">Created</th><th className="px-5 py-4">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={row.id} className="hover:bg-slate-50/70"><td className="px-5 py-4 font-bold">{row.title}</td><td className="px-5 py-4"><Pill>{row.level}</Pill></td><td className="px-5 py-4 text-slate-600">@{row.teacher?.username || '—'}</td><td className="px-5 py-4 text-slate-500">{dateLabel(row.createdAt)}</td><td className="px-5 py-4"><div className="flex gap-2"><button onClick={() => { const title = window.prompt('Course title', row.title); if (title?.trim()) mutate(`/courses/${row.id}`, 'PATCH', { title: title.trim() }, 'Course updated.') }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-50">Rename</button><button onClick={() => { const level = window.prompt('Course level: beginner, intermediate, or advanced', row.level); if (level) mutate(`/courses/${row.id}`, 'PATCH', { level }, 'Course level updated.') }} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-50">Set level</button>{isAdmin && <button onClick={() => window.confirm(`Delete “${row.title}”? This will also remove its lessons.`) && mutate(`/courses/${row.id}`, 'DELETE', null, 'Course deleted.')} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50">Delete</button>}</div></td></tr>)}</tbody></table>{rows.length === 0 && !busy && <p className="p-10 text-center text-sm text-slate-400">No courses found on this page.</p>}</div></div>}
        {tab === 'Reports' && <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-4">Report</th><th className="px-5 py-4">Reporter</th><th className="px-5 py-4">Reported user</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Received</th><th className="px-5 py-4">Review</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={row.id} className="align-top hover:bg-slate-50/70"><td className="max-w-xs px-5 py-4"><p className="font-bold">{row.reason}</p><p className="mt-1 text-xs leading-5 text-slate-500">{row.details || 'No additional details.'}</p></td><td className="px-5 py-4 text-slate-600">@{row.reporter?.username || '—'}</td><td className="px-5 py-4 font-semibold">@{row.reportedUser?.username || '—'}</td><td className="px-5 py-4"><Pill>{row.status}</Pill></td><td className="px-5 py-4 text-slate-500">{dateLabel(row.createdAt)}</td><td className="px-5 py-4"><select aria-label={`Update report ${row.id}`} value={row.status} onChange={(e) => mutate(`/reports/${row.id}`, 'PATCH', { status: e.target.value }, 'Report status updated.')} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold outline-none focus:border-violet-500"><option value="PENDING">Pending</option><option value="REVIEWED">Reviewed</option><option value="DISMISSED">Dismissed</option></select></td></tr>)}</tbody></table>{rows.length === 0 && !busy && <p className="p-10 text-center text-sm text-slate-400">No reports found on this page.</p>}</div></div>}
        {tab !== 'Overview' && <div className="mt-5 flex justify-end gap-2"><button disabled={page <= 1 || busy} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-40">Previous</button><button disabled={rows.length < pageSize || busy} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-40">Next</button></div>}
      </section>
    </div>
  </main>
}
