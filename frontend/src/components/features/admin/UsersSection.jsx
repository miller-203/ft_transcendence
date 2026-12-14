import Presence from "./Presence"
function dateLabel(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
}

function Badge({ children }) {
  const tone = children === 'ACTIVE' ? 'bg-green-50 text-green-800' : children === 'BANNED' ? 'bg-red-50 text-red-800' : 'bg-neutral-100 text-neutral-700'
  return <span className={`inline-flex w-max items-center rounded-full px-2 py-[5px] text-[9px] font-bold ${tone}`}>{children || '—'}</span>
}

const actionClass = 'min-h-[27px] cursor-pointer rounded-lg border border-neutral-200 bg-white px-2 text-[10px] font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-50'
const cellClass = 'border-t border-neutral-100 px-4 py-3.5 align-middle text-xs text-neutral-500'

export default function UsersSection({ rows, currentUserId, isAdmin, busy, onCreate, onUpdate, onDelete }) {
  return <section className="overflow-hidden rounded-[10px] border border-neutral-200 bg-white">
    <header className="flex flex-wrap items-center justify-between gap-3.5 border-b border-neutral-200 px-[18px] py-[18px]">
      <div><h2 className="m-0 text-[13px] font-semibold">User accounts</h2><p className="mt-[5px] text-[10px] text-neutral-400">Review account access and manage your learning community.</p></div>
      {isAdmin && <button onClick={onCreate} className="min-h-[35px] cursor-pointer rounded-lg border border-neutral-950 bg-neutral-950 px-[13px] text-[11px] font-semibold text-white transition hover:border-neutral-700 hover:bg-neutral-800">＋ Create user</button>}
    </header>
    <div className="overflow-x-auto"><table className="w-full border-collapse text-left">
      <thead className="bg-neutral-50"><tr>{['User', 'Type', 'Role', 'Status', 'Joined', 'Actions'].map((heading) => <th key={heading} className="whitespace-nowrap px-4 py-3 text-[9px] font-bold uppercase tracking-[.09em] text-neutral-400">{heading}</th>)}</tr></thead>
      <tbody className="[&_tr]:transition-colors [&_tr:hover]:bg-neutral-50">{rows.map((row) => <tr key={row.id}>
        <td className={cellClass}><div className="flex items-center gap-[9px]"><span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-neutral-200 bg-neutral-100 text-[10px] font-bold text-neutral-800">{(row.username || 'U').slice(0, 1).toUpperCase()}</span><div><strong className="font-semibold text-neutral-800">@{row.username}</strong><Presence online={row.isOnline} /></div></div></td>
        <td className={cellClass}>{row.type || '—'}</td><td className={cellClass}><Badge>{row.role}</Badge></td><td className={cellClass}><Badge>{row.status}</Badge></td><td className={cellClass}>{dateLabel(row.createdAt)}</td>
        <td className={cellClass}><div className="flex flex-wrap gap-[5px]">{row.role !== 'ADMIN' && row.id !== currentUserId && (isAdmin || row.role === 'USER') && <>
          <button onClick={() => onUpdate(row, { status: row.status === 'BANNED' ? 'ACTIVE' : 'BANNED' }, 'User status updated.')} className={actionClass}>{row.status === 'BANNED' ? 'Unban' : 'Ban'}</button>
          {isAdmin && <button onClick={() => onUpdate(row, { role: row.role === 'MODERATOR' ? 'USER' : 'MODERATOR' }, 'User role updated.')} className={actionClass}>{row.role === 'MODERATOR' ? 'Remove mod' : 'Make mod'}</button>}
          {isAdmin && <button onClick={() => onDelete(row)} className={`${actionClass} border-red-100 text-red-800 hover:bg-red-50`}>Delete</button>}
        </>}</div></td>
      </tr>)}</tbody>
    </table></div>
    {rows.length === 0 && !busy && <div className="px-4 py-[38px] text-center text-xs text-neutral-400">No users found on this page.</div>}
  </section>
}
