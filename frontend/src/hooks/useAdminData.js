import { useCallback, useEffect, useRef, useState } from 'react'
import { adminRequest } from '../api/admin'
const pageSize = 10

export default function useAdminData(allowed) {
  const [tab, setTab] = useState(() => (window.history.state?.adminTab === 'Users' ? 'Users' : 'Overview'))
  const [overview, setOverview] = useState(null)
  const [logins, setLogins] = useState(null)
  const [latestReports, setLatestReports] = useState([])
  const [rows, setRows] = useState([])
  const [hasNext, setHasNext] = useState(false)
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(null)

  const requestId = useRef(0)
  const load = useCallback(
    async (silent = false) => {
      if (!allowed) return
      const id = ++requestId.current
      if (!silent) {
        setRows([])
        setHasNext(false)
        setBusy(true)
        setError('')
      }
      try {
        if (tab === 'Overview') {
          const [summary, recent, reports] = await Promise.all([
            adminRequest('/overview'),
            adminRequest('/logins'),
            adminRequest(`/reports?page=1&pageSize=${pageSize}`),
          ])
          if (id !== requestId.current) return
          setOverview(summary)
          setLogins(recent)
          setLatestReports(
            Array.isArray(reports) ? reports.filter((report) => report.status === 'PENDING').slice(0, 4) : [],
          )
        } else {
          const data = await adminRequest(
            `/${tab.toLowerCase()}?page=${page}&pageSize=${pageSize}&pagination=true`,
          )
          if (id !== requestId.current) return
          if (!data.rows.length && page > 1) {
            setPage(page - 1)
            return
          }
          setRows(data.rows)
          setHasNext(data.hasNext)
        }
      } catch (err) {
        if (!silent && id === requestId.current) setError(err.message)
      } finally {
        if (id === requestId.current) setBusy(false)
      }
    },
    [allowed, page, tab],
  )

  useEffect(() => {
    requestId.current++
    const task = window.setTimeout(load, 0)
    return () => {
      window.clearTimeout(task)
    }
  }, [load])

  useEffect(() => {
    if (!allowed || busy || (tab !== 'Users' && tab !== 'Overview')) return
    const timer = window.setInterval(() => {
      if (!document.hidden) load(true)
    }, 30000)
    return () => window.clearInterval(timer)
  }, [allowed, busy, load, tab])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 3000)
    return () => window.clearTimeout(timer)
  }, [notice])

  async function mutate(path, method, payload, success) {
    setNotice(null)
    setError('')
    try {
      await adminRequest(path, { method, ...(payload ? { body: JSON.stringify(payload) } : {}) })
      setNotice({ message: success })
      await load()
    } catch (err) {
      setNotice({ message: err.message, failed: true })
    }
  }

  function changeTab(next) {
    if (tab === next) return
    window.history.replaceState({ ...window.history.state, adminTab: next }, '')
    setRows([])
    setHasNext(false)
    setTab(next)
    setPage(1)
    setNotice(null)
  }
  return {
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
  }
}
