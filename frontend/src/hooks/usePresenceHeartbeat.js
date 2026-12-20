import { useEffect } from 'react'
import { API_URL } from '../config/env'
import { sessionRequest } from '../api/session'

const HEARTBEAT_INTERVAL = 10_000

export default function usePresenceHeartbeat(userId) {
  useEffect(() => {
    if (!userId) return

    let sending = false
    async function sendHeartbeat() {
      if (sending) return
      sending = true
      try {
        await sessionRequest(`${API_URL}/api/users/heartbeat`, { method: 'POST' })
      } catch {
        // The server will expire presence if heartbeats stop arriving.
      } finally {
        sending = false
      }
    }

    sendHeartbeat()
    const timer = setInterval(sendHeartbeat, HEARTBEAT_INTERVAL)
    return () => clearInterval(timer)
  }, [userId])
}
