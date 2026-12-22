import { notify, reportError } from '../../../utils/notifications'
import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { adminRequest } from '../../../api/admin'
const pageSize = 10

export default function useAdminData(allowed) {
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

  const [refreshCount, setRefreshCount] = useState(0)

  function reload() {
    setRefreshCount((count) => count + 1)
  }

  useEffect(() => {
    if (!allowed) return
    const controller = new AbortController()
    const { signal } = controller
    let loading = false

    async function load(silent = false) {
      if (loading) return
      loading = true
      if (!silent) {
        setRows([])
        setHasNext(false)
        setBusy(true)
        setError('')
      }
      try {
        if (tab === 'Overview') {
          const [summary, recent] = await Promise.all([
            adminRequest('/overview', { signal }),
            adminRequest('/logins', { signal }),
          ])
          if (signal.aborted) return
          setOverview(summary)
          setLogins(recent)
        } else {
          const data = await adminRequest(`/users?page=${page}&pageSize=${pageSize}&pagination=true`, {
            signal,
          })
          if (signal.aborted) return
          if (!data.rows.length && page > 1) {
            setPage(page - 1)
            return
          }
          setRows(data.rows)
          setHasNext(data.hasNext)
        }
        setError('')
      } catch (err) {
        if (!signal.aborted && !silent) setError(reportError(err))
      } finally {
        loading = false
        if (!signal.aborted) setBusy(false)
      }
    }

    const task = setTimeout(load, 0)
    const timer = setInterval(() => {
      if (!document.hidden) load(true)
    }, 30000)
    return () => {
      controller.abort()
      clearTimeout(task)
      clearInterval(timer)
    }
  }, [allowed, page, tab, refreshCount])

  async function mutate(path, method, payload, success) {
    setError('')
    try {
      await adminRequest(path, { method, ...(payload ? { body: JSON.stringify(payload) } : {}) })
      notify(success, false)
      reload()
    } catch (err) {
      reportError(err)
    }
  }

  function changeTab(next) {
    if (tab === next) return
    navigate('/admin', { replace: true, state: { adminTab: next } })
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
    mutate,
    changeTab,
  }
}
