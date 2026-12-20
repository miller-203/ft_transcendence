import { useLanguage } from '../../context/LanguageContext'
import { notify, reportError } from '../../utils/notifications'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import useAdminData from '../../hooks/useAdminData'
import { adminRequest } from '../../api/admin'
import UserDialog from '../../components/features/admin/UserDialog'
import UsersSection from '../../components/features/admin/UsersSection'
import AdminOverview from '../../components/features/admin/AdminOverview'
import ConfirmationDialog from '../../components/features/admin/ConfirmationDialog'
import AdminSidebar from '../../components/features/admin/AdminSidebar'
import AdminWorkspace from '../../components/features/admin/AdminWorkspace'
import AdminFeedback from '../../components/features/admin/AdminFeedback'
import Pagination from '../../components/features/admin/Pagination'

export default function AdminPage({ user }) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [userDialog, setUserDialog] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const allowed = user.role === 'ADMIN' || user.role === 'MODERATOR'
  const isAdmin = user.role === 'ADMIN'
  const { tab, overview, logins, rows, hasNext, page, setPage, busy, error, reload, mutate, changeTab } =
    useAdminData(allowed)

  async function openEditor(id) {
    try {
      setUserDialog(await adminRequest(`/users/${id}`))
    } catch (err) {
      reportError(err)
    }
  }

  async function saveUser(payload) {
    const { id } = userDialog
    await adminRequest(id ? `/users/${id}` : '/users', {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(payload),
    })
    setUserDialog(null)
    notify(id ? 'User updated successfully.' : 'User created successfully.', false)
    if (!id && page !== 1) setPage(1)
    else reload()
  }

  return (
    <main className="admin-dashboard grid min-h-[calc(100svh-72px)] grid-cols-[248px_minmax(0,1fr)] bg-admin-canvas text-admin-navy max-[1100px]:grid-cols-[210px_minmax(0,1fr)] max-[700px]:block">
      <AdminSidebar tab={tab} changeTab={changeTab} />
      <section className="min-w-0">
        <AdminWorkspace user={user} tab={tab} page={page}>
          <AdminFeedback error={error} busy={busy} tab={tab} load={reload} />
          {tab === 'Overview' && <AdminOverview overview={overview} logins={logins} onNavigate={changeTab} />}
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
                setPendingAction({
                  title: 'Delete user?',
                  messageKey: 'deleteUserWarning',
                  messageValues: { username: row.username },
                  confirmLabel: 'Delete user',
                  onConfirm: () => mutate(`/users/${row.id}`, 'DELETE', null, 'User deleted.'),
                })
              }
            />
          )}

          {tab === 'Users' && <Pagination page={page} setPage={setPage} busy={busy} hasNext={hasNext} />}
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
          message={t(pendingAction.messageKey, pendingAction.messageValues)}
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
