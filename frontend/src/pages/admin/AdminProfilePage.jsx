import { reportError } from '../../utils/notifications'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { adminRequest } from '../../api/admin'
import ProfileCard from '../../components/features/admin/ProfileCard'

export default function AdminProfilePage({ profileId }) {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    adminRequest(`/users/${profileId}`, { signal: controller.signal })
      .then(setProfile)
      .catch((err) => {
        if (!controller.signal.aborted) setError(reportError(err))
      })
    return () => controller.abort()
  }, [profileId])

  return (
    <main className="min-h-[calc(100svh-72px)] bg-admin-canvas px-4 py-10 text-admin-navy">
      <div className="mx-auto max-w-lg">
        <button
          className="cursor-pointer text-admin-blue hover:underline"
          onClick={() => navigate('/admin', { replace: true, state: { adminTab: 'Users' } })}
        >
          ← Back to users
        </button>
        <h1 className="my-5 text-2xl font-semibold">User profile</h1>
        {error ? (
          <p role="alert" className="text-red-800">
            {error}
          </p>
        ) : profile ? (
          <ProfileCard user={profile} />
        ) : (
          <p role="status">Loading profile…</p>
        )}
      </div>
    </main>
  )
}
