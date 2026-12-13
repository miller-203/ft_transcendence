function StatusPill({ children }) {
  const tone = children === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : children === 'BANNED' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${tone}`}>{children || '—'}</span>
}

function dateLabel(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}

export default function UsersSection({ rows, currentUserId, isAdmin, busy, onCreate, onUpdate, onDelete }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div><h2 className="font-bold">User accounts</h2><p className="mt-1 text-xs text-slate-500">Review access and manage your learning community.</p></div>
      {isAdmin && <button onClick={onCreate} className="rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-800">Create user</button>}
    </header>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-400"><tr>{['User', 'Type', 'Role', 'Status', 'Joined', 'Actions'].map((heading) => <th key={heading} className="px-5 py-4">{heading}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => <tr key={row.id} className="hover:bg-slate-50/70">
            <td className="px-5 py-4 font-bold">@{row.username}</td><td className="px-5 py-4 text-slate-600">{row.type || '—'}</td>
            <td className="px-5 py-4"><StatusPill>{row.role}</StatusPill></td><td className="px-5 py-4"><StatusPill>{row.status}</StatusPill></td><td className="px-5 py-4 text-slate-500">{dateLabel(row.createdAt)}</td>
            <td className="px-5 py-4"><div className="flex gap-2">{row.role !== 'ADMIN' && row.id !== currentUserId && <>
              <button onClick={() => onUpdate(row, { status: row.status === 'BANNED' ? 'ACTIVE' : 'BANNED' }, 'User status updated.')} className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold hover:bg-slate-50">{row.status === 'BANNED' ? 'Unban' : 'Ban'}</button>
              {isAdmin && <button onClick={() => onUpdate(row, { role: row.role === 'MODERATOR' ? 'USER' : 'MODERATOR' }, 'User role updated.')} className="rounded-lg border border-violet-200 px-2.5 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-50">{row.role === 'MODERATOR' ? 'Remove mod' : 'Make mod'}</button>}
              {isAdmin && <button onClick={() => onDelete(row)} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50">Delete</button>}
            </>}</div></td>
          </tr>)}
        </tbody>
      </table>
      {rows.length === 0 && !busy && <p className="p-10 text-center text-sm text-slate-400">No users found on this page.</p>}
    </div>
  </section>
}
