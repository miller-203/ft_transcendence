import { tableHeadClass } from './tableStyles'

const badgeTones = {
  ACTIVE: 'bg-admin-mist text-admin-navy',
  REVIEWED: 'bg-admin-mist text-admin-navy',
  BANNED: 'bg-red-100 text-red-800',
  DISMISSED: 'bg-red-100 text-red-800',
  PENDING: 'bg-admin-tint text-admin-accent',
  ADMIN: 'bg-admin-tint text-admin-navy',
  MODERATOR: 'bg-admin-tint text-admin-accent',
  USER: 'bg-admin-mist text-admin-ink',
}

export function StatusBadge({ children }) {
  const value = String(children || '—')
  const tone = badgeTones[value] ?? 'bg-admin-mist text-admin-accent'
  return (
    <span
      className={`inline-flex w-max items-center rounded-full px-2 py-[5px] text-[11px] font-bold ${tone}`}
    >
      {value}
    </span>
  )
}

export default function DataTable({ children, headers, minWidth = '680px', empty, busy }) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-admin-line bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left" style={{ minWidth }}>
          <thead className="bg-admin-mist">
            <tr>
              {headers.map((heading) => (
                <th key={heading} className={tableHeadClass}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_tr]:transition-colors [&_tr:hover]:bg-admin-canvas [&_td]:border-t [&_td]:border-admin-mist [&_td]:px-4 [&_td]:py-3.5 [&_td]:align-middle [&_td]:text-xs [&_td]:text-admin-ink [&_td_strong]:font-semibold [&_td_strong]:text-admin-navy [&_td_small]:mt-1 [&_td_small]:block [&_td_small]:max-w-[250px] [&_td_small]:text-[11px] [&_td_small]:leading-relaxed [&_td_small]:text-admin-muted">
            {children}
          </tbody>
        </table>
      </div>
      {empty && !busy && <div className="px-4 py-[38px] text-center text-xs text-admin-muted">{empty}</div>}
    </div>
  )
}
