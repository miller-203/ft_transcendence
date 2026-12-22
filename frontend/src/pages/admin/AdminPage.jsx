import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'
import { adminRequest } from '../../api/admin'
import { notify, reportError } from '../../utils/notifications'
import useAdminData from './hooks/useAdminData'
import AdminFeedback from './components/AdminFeedback'
import AdminOverview from './components/AdminOverview'
import AdminSidebar from './components/AdminSidebar'
import AdminWorkspace from './components/AdminWorkspace'
import ConfirmationDialog from './components/ConfirmationDialog'
import Pagination from './components/Pagination'
import UserDialog from './components/UserDialog'
import UsersSection from './components/UsersSection'

export default function AdminPage({ user }) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [userDialog, setUserDialog] = useState(null)
  const [pendingAction, setPendingAction] = useState(null)
  const isAdmin = user.role === 'ADMIN'

  const adminData = useAdminData(isAdmin || user.role === 'MODERATOR')

  // Open one user's details in the edit dialog.
  async function openUserEditor(userId) {
    try {
      const selectedUser = await adminRequest(`/users/${userId}`)
      setUserDialog(selectedUser)
    } catch (error) {
      reportError(error)
    }
  }

  // Save a new account or the edited account, then refresh the table.
  async function saveUser(userChanges) {
    const userId = userDialog.id
    const endpoint = userId ? `/users/${userId}` : '/users'
    const method = userId ? 'PATCH' : 'POST'
    const payload = userId
      ? userChanges
      : { ...userChanges, avatar: '/avatars/avatar-1.svg' }

    await adminRequest(endpoint, {
      method,
      body: JSON.stringify(payload),
    })

    setUserDialog(null)
    notify(userId ? 'User updated successfully.' : 'User created successfully.', false)

    if (!userId && adminData.page !== 1) adminData.setPage(1)
    else adminData.reload()
  }

  // Ask for confirmation first so a user cannot be deleted by an accidental click.
  function askToDeleteUser(row) {
    setPendingAction({
      title: 'Delete user?',
      messageKey: 'deleteUserWarning',
      messageValues: { username: row.username },
      confirmLabel: 'Delete user',
      onConfirm: () =>
        adminData.updateUser(`/users/${row.id}`, 'DELETE', null, 'User deleted.'),
    })
  }

  async function confirmPendingAction() {
    await pendingAction?.onConfirm()
    setPendingAction(null)
  }

  function openProfile(userId) {
    navigate(`/profile/${userId}`)
  }

  return (
    <main className="admin-dashboard grid min-h-[calc(100svh-72px)] grid-cols-[248px_minmax(0,1fr)] bg-admin-canvas text-admin-navy max-[1100px]:grid-cols-[210px_minmax(0,1fr)] max-[700px]:block">
      <AdminSidebar tab={adminData.tab} changeTab={adminData.changeTab} />

      <section className="min-w-0">
        <AdminWorkspace user={user} tab={adminData.tab} page={adminData.page}>
          <AdminFeedback
            error={adminData.error}
            busy={adminData.busy}
            tab={adminData.tab}
            load={adminData.reload}
          />

          {adminData.tab === 'Overview' && (
            <AdminOverview
              overview={adminData.overview}
              logins={adminData.logins}
              onNavigate={adminData.changeTab}
            />
          )}

          {adminData.tab === 'Users' && (
            <>
              <UsersSection
                onProfile={openProfile}
                rows={adminData.rows}
                currentUserId={user.id}
                isAdmin={isAdmin}
                busy={adminData.busy}
                onCreate={() => setUserDialog({})}
                onEdit={openUserEditor}
                onUpdate={(row, changes, message) =>
                  adminData.updateUser(`/users/${row.id}`, 'PATCH', changes, message)
                }
                onDelete={askToDeleteUser}
              />
              <Pagination
                page={adminData.page}
                setPage={adminData.setPage}
                busy={adminData.busy}
                hasNext={adminData.hasNext}
              />
            </>
          )}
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
          onConfirm={confirmPendingAction}
        />
      )}
    </main>
  )
}
