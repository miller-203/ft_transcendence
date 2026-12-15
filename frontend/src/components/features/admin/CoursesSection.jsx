import DataTable, { StatusBadge } from './DataTable'
import dateLabel from '../../../utils/dateLabel'
import { tableCellClass, smallButtonClass } from './tableStyles'

export default function CoursesSection({ rows, busy, mutate, isAdmin, askToConfirm }) {
  return (
    <DataTable
      headers={['Course', 'Level', 'Teacher', 'Created', 'Actions']}
      minWidth="760px"
      busy={busy}
      empty="No courses found on this page."
    >
      {rows.map((row) => (
        <tr key={row.id}>
          <td className={tableCellClass}>
            <strong className="font-semibold text-admin-navy">{row.title}</strong>
          </td>
          <td className={tableCellClass}>
            <StatusBadge>{row.level}</StatusBadge>
          </td>
          <td className={tableCellClass}>@{row.teacher?.username || '—'}</td>
          <td className={tableCellClass}>{dateLabel(row.createdAt)}</td>
          <td className={tableCellClass}>
            <div className="flex flex-wrap gap-[5px]">
              <button
                className={smallButtonClass}
                onClick={() => {
                  const title = window.prompt('Course title', row.title)
                  if (title?.trim())
                    mutate(`/courses/${row.id}`, 'PATCH', { title: title.trim() }, 'Course updated.')
                }}
              >
                Rename
              </button>
              <button
                className={smallButtonClass}
                onClick={() => {
                  const level = window.prompt('Course level: beginner, intermediate, or advanced', row.level)
                  if (level) mutate(`/courses/${row.id}`, 'PATCH', { level }, 'Course level updated.')
                }}
              >
                Set level
              </button>
              {isAdmin && (
                <button
                  className={`${smallButtonClass} border-red-200! bg-red-50! text-red-800! hover:bg-red-100!`}
                  onClick={() =>
                    askToConfirm({
                      title: 'Delete course?',
                      message: `Delete “${row.title}”? This will also remove its lessons. This cannot be undone.`,
                      confirmLabel: 'Delete course',
                      onConfirm: () => mutate(`/courses/${row.id}`, 'DELETE', null, 'Course deleted.'),
                    })
                  }
                >
                  Delete
                </button>
              )}
            </div>
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
