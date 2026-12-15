import { useState } from 'react'
import useAdminData from '../../hooks/useAdminData'
import useAuth from '../../hooks/useAuth'
import { adminRequest } from '../../api/admin'
import UserDialog from '../../components/features/admin/UserDialog'
import UsersSection from '../../components/features/admin/UsersSection'
import AdminOverview from '../../components/features/admin/AdminOverview'
import ConfirmationDialog from '../../components/features/admin/ConfirmationDialog'
import AdminSidebar from '../../components/features/admin/AdminSidebar'
import AdminWorkspace from '../../components/features/admin/AdminWorkspace'
import AdminFeedback from '../../components/features/admin/AdminFeedback'
import Pagination from '../../components/features/admin/Pagination'
import CoursesSection from '../../components/features/admin/CoursesSection'
import ReportsSection from '../../components/features/admin/ReportsSection'
import { buttonClass } from '../../components/features/admin/tableStyles'

export default function AdminPage({ navigate }) {
  const { user } = useAuth()
  const [userDialog, setUserDialog] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const allowed = user.role === 'ADMIN' || user.role === 'MODERATOR'
  const isAdmin = user.role === 'ADMIN'
  const {
    tab,
    overview,
    logins,
    latestReports,
    rows,
    hasNext,
    page,
    setPage,
    busy,
    error,
    notice,
    setNotice,
    load,
    mutate,
    changeTab,
  } = useAdminData(allowed)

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

  function askToConfirm(action) {
    setPendingAction(action)
  }

  if (!allowed)
    return (
      <main className="admin-dashboard grid min-h-[calc(100svh-72px)] place-items-center bg-admin-canvas p-6">
        <section className="w-full max-w-[420px] rounded-[13px] border border-admin-line bg-white p-9 text-center">
          <span className="text-[11px] font-bold tracking-[.14em] text-admin-muted">LEARNHUB · ADMIN</span>
          <h1 className="mb-2 mt-3 text-2xl font-semibold tracking-tight">Access restricted</h1>
          <p className="mb-[22px] text-[13px] leading-relaxed text-admin-ink">
            This workspace is available to administrators and moderators.
          </p>
          <button
            className={`${buttonClass} border-admin-blue bg-admin-blue text-white hover:border-blue-700 hover:bg-blue-700`}
            onClick={() => navigate('/dashboard')}
          >
            Back to dashboard
          </button>
        </section>
      </main>
    )

  return (
    <main className="admin-dashboard grid min-h-[calc(100svh-72px)] grid-cols-[248px_minmax(0,1fr)] bg-admin-canvas text-admin-navy max-[1100px]:grid-cols-[210px_minmax(0,1fr)] max-[700px]:block">
      <AdminSidebar tab={tab} changeTab={changeTab} overview={overview} />
      <section className="min-w-0">
        <AdminWorkspace user={user} tab={tab} page={page}>
          <AdminFeedback notice={notice} error={error} busy={busy} tab={tab} load={load} />
          {tab === 'Overview' && (
            <AdminOverview
              overview={overview}
              logins={logins}
              reports={latestReports}
              onNavigate={changeTab}
            />
          )}
          {tab === 'Users' && (
            <UsersSection
              onProfile={(id) => navigate(`/profile/${id}`)}
              rows={rows}
              currentUserId={user.id}
              isAdmin={isAdmin}
              busy={busy}
              onCreate={() => setUserDialog({})}
              onEdit={openEditor}
              onUpdate={(row, changes, success) => mutate(`/users/${row.id}`, 'PATCH', changes, success)}
              onDelete={(row) =>
                askToConfirm({
                  title: 'Delete user?',
                  message: `Delete @${row.username}? This removes their account, friendships, reports involving them, and any courses they teach, including lessons and student progress. This cannot be undone.`,
                  confirmLabel: 'Delete user',
                  onConfirm: () => mutate(`/users/${row.id}`, 'DELETE', null, 'User deleted.'),
                })
              }
            />
          )}

          {tab === 'Courses' && (
            <CoursesSection
              rows={rows}
              busy={busy}
              isAdmin={isAdmin}
              mutate={mutate}
              askToConfirm={askToConfirm}
            />
          )}
          {tab === 'Reports' && <ReportsSection rows={rows} busy={busy} mutate={mutate} />}
          {tab !== 'Overview' && <Pagination page={page} setPage={setPage} busy={busy} hasNext={hasNext} />}
        </AdminWorkspace>
      </section>
      {userDialog && (
        <UserDialog
          canChangeType={isAdmin}
          key={userDialog.id || 'create'}
          user={userDialog}
          onClose={() => setUserDialog(null)}
          onSave={saveUser}
        />
      )}
      {pendingAction && (
        <ConfirmationDialog
          {...pendingAction}
          onClose={() => setPendingAction(null)}
          onConfirm={async () => {
            await pendingAction.onConfirm()
            setPendingAction(null)
          }}
        />
      )}
    </main>
  )
}
