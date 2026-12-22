import { useLanguage } from '../../../context/LanguageContext'
import dateLabel from '../../../utils/dateLabel'
import { tableCellClass as cellClass, tableHeadClass } from './tableStyles'
import Presence from './Presence'
import StatusBadge from './StatusBadge'

const actionClass =
  'min-h-[27px] cursor-pointer rounded-lg border border-admin-line bg-white px-2 text-[11px] font-semibold text-admin-navy transition hover:border-admin-line hover:bg-admin-canvas'
export default function UsersSection({
  rows,
  currentUserId,
  isAdmin,
  busy,
  onProfile,
  onCreate,
  onEdit,
  onUpdate,
  onDelete,
}) {
  const { t, tr, language } = useLanguage()
  return (
    <section className="overflow-hidden rounded-[10px] border border-admin-line bg-white">
      <header className="flex flex-wrap items-center justify-between gap-3.5 border-b border-admin-line px-[18px] py-[18px]">
        <div>
          <h2 className="m-0 text-[13px] font-semibold">{t('userAccounts')}</h2>
          <p className="mt-[5px] text-[11px] text-admin-muted">
            {t('reviewAccountsDescription')}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={onCreate}
            className="min-h-[35px] cursor-pointer rounded-lg border border-admin-blue bg-admin-blue px-[13px] text-[11px] font-semibold text-white transition hover:border-blue-700 hover:bg-blue-700"
          >
            ＋ {t('createUser')}
          </button>
        )}
      </header>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-start">
          <thead className="bg-admin-mist">
            <tr>
              {['User', 'Type', 'Role', 'Status', 'Joined', 'Actions'].map((heading) => (
                <th key={heading} className={tableHeadClass}>
                  {tr(heading)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_tr]:transition-colors [&_tr:hover]:bg-admin-canvas">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className={cellClass}>
                  <div className="flex items-center gap-[9px]">
                    <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full border border-admin-line bg-admin-mist text-[11px] font-bold text-admin-navy">
                      {(row.username || 'U').slice(0, 1).toUpperCase()}
                    </span>
                    <div>
                      {(isAdmin || row.role === 'USER') && row.id !== currentUserId ? (
                        <button
                          type="button"
                          className="cursor-pointer text-admin-blue hover:underline"
                          onClick={() => onProfile(row.id)}
                        >
                          @{row.username}
                        </button>
                      ) : (
                        <strong className="font-semibold text-admin-navy">@{row.username}</strong>
                      )}
                      <Presence online={row.isOnline} />
                    </div>
                  </div>
                </td>
                <td className={cellClass}>{row.type ? t(row.type) : '—'}</td>
                <td className={cellClass}>
                  <StatusBadge>{row.role}</StatusBadge>
                </td>
                <td className={cellClass}>
                  <StatusBadge>{row.status}</StatusBadge>
                </td>
                <td className={cellClass}>{dateLabel(row.createdAt, language)}</td>
                <td className={cellClass}>
                  <div className="flex flex-wrap gap-[5px]">
                    {row.role !== 'ADMIN' && row.id !== currentUserId && (isAdmin || row.role === 'USER') && (
                      <>
                        <button onClick={() => onEdit(row.id)} className={actionClass}>
                          {t('edit')}
                        </button>
                        <button
                          onClick={() =>
                            onUpdate(
                              row,
                              { status: row.status === 'BANNED' ? 'ACTIVE' : 'BANNED' },
                              'User status updated.',
                            )
                          }
                          className={actionClass}
                        >
                          {row.status === 'BANNED' ? t('unban') : t('ban')}
                        </button>
                        {isAdmin && (
                          <button
                            onClick={() =>
                              onUpdate(
                                row,
                                { role: row.role === 'MODERATOR' ? 'USER' : 'MODERATOR' },
                                'User role updated.',
                              )
                            }
                            className={actionClass}
                          >
                            {row.role === 'MODERATOR' ? t('removeMod') : t('makeMod')}
                          </button>
                        )}
                        {isAdmin && (
                          <button
                            onClick={() => onDelete(row)}
                            className={`${actionClass} border-red-200! bg-red-50! text-red-800! hover:bg-red-100!`}
                          >
                            {t('delete')}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && !busy && (
        <div className="px-4 py-[38px] text-center text-xs text-admin-muted">
          {t('noUsers')}
        </div>
      )}
    </section>
  )
}
