import { reportError } from '../../../utils/notifications'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchFriends } from '../../../api/profileApi'

export default function RightNavbar({ user }) {
  const [friends, setFriends] = useState([])

  useEffect(() => {
    let active = true
    fetchFriends()
      .then((data) => {
        if (active && Array.isArray(data)) setFriends(data)
      })
      .catch((error) => {
        if (active) reportError(error, 'Could not load friends.')
      })
    return () => {
      active = false
    }
  }, [])

  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'Learner'
  return (
    <aside aria-label="Your profile and friends" className="space-y-4 lg:sticky lg:top-6 lg:self-start">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mt-4 flex flex-col items-center gap-3">
          <img
            src={user.avatar || '/avatars/avatar-1.svg'}
            alt=""
            className="h-12 w-12 rounded-full bg-violet-50 object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900">{displayName}</p>
          </div>
        </div>
        <p className="mt-4 line-clamp-3 text-xs leading-5 text-slate-500">
          {user.bio || 'Keep learning, one lesson at a time.'}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-500 text-sm text-violet-700">{friends.length || 0} Friends</span>
          <span className="font-bold text-violet-700">{user.type || user.role}</span>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        {friends.length ? (
          <ul className="mt-4 space-y-3">
            {friends.map((friend) => (
              <li key={friend.id} className="flex items-center gap-3">
                <img
                  src={friend.avatar || '/avatars/avatar-1.svg'}
                  alt=""
                  className="h-9 w-9 rounded-full bg-slate-100 object-cover"
                />
                <div className="min-w-0">
                  <Link
                    className="block truncate text-sm font-semibold hover:text-violet-700 hover:underline"
                    to={`/profile/${friend.id}`}
                  >
                    {friend.name || friend.username}
                  </Link>
                  <p className="text-xs text-slate-400">@{friend.username}</p>
                </div>
                <span
                  title={friend.isOnline ? 'Online' : 'Offline'}
                  className={`ml-auto h-2 w-2 rounded-full ${friend.isOnline ? 'bg-emerald-400' : 'bg-slate-400'}`}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
            Your friend list will show here when you connect with other learners.
          </p>
        )}
      </section>
    </aside>
  )
}
