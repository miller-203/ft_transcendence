import DataTable, { StatusBadge } from './DataTable'
import dateLabel from '../../../utils/dateLabel'
import { tableCellClass } from './tableStyles'

export default function ReportsSection({ rows, busy, mutate }) {
  return (
    <DataTable
      headers={['Report', 'Reporter', 'Reported user', 'Status', 'Received', 'Review']}
      minWidth="820px"
      busy={busy}
      empty="No reports found on this page."
    >
      {rows.map((row) => (
        <tr key={row.id}>
          <td className={`${tableCellClass} max-w-xs align-top`}>
            <strong className="font-semibold text-admin-navy">{row.reason}</strong>
            <small className="mt-1 block max-w-[250px] text-[11px] leading-relaxed text-admin-muted">
              {row.details || 'No additional details.'}
            </small>
          </td>
          <td className={tableCellClass}>@{row.reporter?.username || '—'}</td>
          <td className={`${tableCellClass} align-top`}>
            <strong className="font-semibold text-admin-navy">@{row.reportedUser?.username || '—'}</strong>
          </td>
          <td className={`${tableCellClass} align-top`}>
            <StatusBadge>{row.status}</StatusBadge>
          </td>
          <td className={`${tableCellClass} align-top`}>{dateLabel(row.createdAt)}</td>
          <td className={`${tableCellClass} align-top`}>
            <select
              aria-label={`Update report ${row.id}`}
              value={row.status}
              onChange={(event) =>
                mutate(
                  `/reports/${row.id}`,
                  'PATCH',
                  { status: event.target.value },
                  'Report status updated.',
                )
              }
              className="rounded-md border border-admin-line bg-white px-[9px] py-[7px] text-[11px] text-admin-navy outline-none focus:border-admin-blue"
            >
              <option value="PENDING">Pending</option>
              <option value="REVIEWED">Reviewed</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
