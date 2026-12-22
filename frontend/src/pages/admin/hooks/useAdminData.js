import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { adminRequest } from '../../../api/admin'
import { notify, reportError } from '../../../utils/notifications'

const USERS_PER_PAGE = 10
const REFRESH_INTERVAL_MS = 30_000

export default function useAdminData(canViewAdminPage) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const tab = state?.adminTab === 'Users' ? 'Users' : 'Overview'

  const [overview, setOverview] = useState(null)
  const [logins, setLogins] = useState(null)
  const [rows, setRows] = useState([])
  const [hasNext, setHasNext] = useState(false)
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [refreshVersion, setRefreshVersion] = useState(0)

  // Change the version to ask the effect below to reload the current tab.
  function reload() {
    setRefreshVersion((version) => version + 1)
  }

  useEffect(() => {
    if (!canViewAdminPage) return

    const controller = new AbortController()
    const { signal } = controller
    let requestInProgress = false

    // Load one tab. Silent loads happen in the background and keep the current view visible.
    async function loadTab(silent = false) {
      if (requestInProgress) return
      requestInProgress = true

      if (!silent) {
        setRows([])
        setHasNext(false)
        setBusy(true)
        setError('')
      }

      try {
        if (tab === 'Overview') {
          const [summary, recentLogins] = await Promise.all([
            adminRequest('/overview', { signal }),
            adminRequest('/logins', { signal }),
          ])
          if (signal.aborted) return

          setOverview(summary)
          setLogins(recentLogins)
        } else {
          const result = await adminRequest(
            `/users?page=${page}&pageSize=${USERS_PER_PAGE}&pagination=true`,
            { signal },
          )
          if (signal.aborted) return

          // If a deletion emptied this page, go back to the last page with users.
          if (result.rows.length === 0 && page > 1) {
            setPage(page - 1)
            return
          }

          setRows(result.rows)
          setHasNext(result.hasNext)
        }

        setError('')
      } catch (requestError) {
        if (!signal.aborted && !silent) setError(reportError(requestError))
      } finally {
        requestInProgress = false
        if (!signal.aborted) setBusy(false)
      }
    }

    const firstLoad = setTimeout(() => loadTab(), 0)
    const backgroundRefresh = setInterval(() => {
      if (!document.hidden) loadTab(true)
    }, REFRESH_INTERVAL_MS)

    return () => {
      controller.abort()
      clearTimeout(firstLoad)
      clearInterval(backgroundRefresh)
    }
  }, [canViewAdminPage, page, tab, refreshVersion])

  // Apply one user change, show feedback, then reload the current tab.
  async function updateUser(path, method, changes, successMessage) {
    setError('')
    try {
      await adminRequest(path, {
        method,
        ...(changes ? { body: JSON.stringify(changes) } : {}),
      })
      notify(successMessage, false)
      reload()
    } catch (requestError) {
      reportError(requestError)
    }
  }

  // Remember the selected tab in route state and reset pagination when switching views.
  function changeTab(nextTab) {
    if (tab === nextTab) return

    navigate('/admin', { replace: true, state: { adminTab: nextTab } })
    setRows([])
    setHasNext(false)
    setPage(1)
  }

  return {
    tab,
    overview,
    logins,
    rows,
    hasNext,
    page,
    setPage,
    busy,
    error,
    reload,
    updateUser,
    changeTab,
  }
}
