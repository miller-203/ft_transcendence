import { useLanguage } from '../../../context/LanguageContext'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchFriends } from '../../../api/profileApi'


function ProfileCard({ user, friendsCount }) {
  const { t } = useLanguage()

  const displayName =
    [user.firstName, user.lastName]
      .filter(Boolean)
      .join(' ') ||
    user.username ||
    t('LEARNER')

  return (
    <div className="rounded-2xl border border-admin-line bg-white p-5 shadow-sm">

      <div className="mt-4 flex flex-col items-center gap-3">

        <img
          src={user.avatar || '/avatars/avatar-1.svg'}
          alt=""
          className="h-12 w-12 rounded-full bg-admin-mist object-cover"
        />

        <div className="min-w-0 text-center">
          <p className="truncate text-sm font-bold text-admin-navy">
            {displayName}
          </p>

          <p className="text-sm text-admin-muted">
            @{user.username}
          </p>
        </div>

      </div>

      <p className="mt-4 line-clamp-3 text-xs leading-5 text-admin-muted">
        {user.bio || t('defaultBio')}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-admin-mist pt-3 text-xs">

        <span className="text-sm text-admin-accent">
          {friendsCount ?? '—'} {t('friends')}
        </span>

        <span className="font-bold text-admin-accent">
          {t(user.type || user.role || 'LEARNER')}
        </span>

      </div>

    </div>
  )
}


function FriendsSection({ friends, loading, error }) {
  const { t, tError } = useLanguage()

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="mb-4 flex items-center justify-between">

        <h2 className="text-base font-bold text-slate-900">
          {t('friends')}
        </h2>

        {!loading && !error && (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
            {friends.length}
          </span>
        )}

      </div>

      {loading ? (

        <p className="text-sm text-slate-500">
          {t('loadingFriends')}
        </p>

      ) : error ? (

        <p className="text-sm text-red-600">
          {tError(error, 'friendsError')}
        </p>

      ) : friends.length === 0 ? (

        <p className="text-sm text-slate-500">
          {t('noFriends')}
        </p>

      ) : (

        <ul className="max-h-[350px] space-y-4 overflow-y-auto">

          {friends.map((friend) => (

            <li
              key={friend.id}
              className="flex items-center gap-3"
            >

              <img
                src={friend.avatar || '/avatars/avatar-1.svg'}
                alt=""
                className="h-10 w-10 shrink-0 rounded-full bg-slate-100 object-cover"
              />

              <div className="min-w-0">

                <Link
                  className="block truncate text-sm font-semibold text-slate-900 hover:text-violet-700 hover:underline"
                  to={`/profile/${friend.id}`}
                >
                  {[friend.firstName, friend.lastName]
                    .filter(Boolean)
                    .join(' ') || friend.username}
                </Link>

                <p className="truncate text-xs text-slate-500">
                  @{friend.username}
                </p>

              </div>

            </li>

          ))}

        </ul>

      )}

    </section>
  )
}


function ActivitySidebar({ user }) {
  const { t } = useLanguage()

  const [friends, setFriends] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {

    let cancelled = false

    async function loadFriends() {
      try {
        const data = await fetchFriends()

        if (!Array.isArray(data)) {
          throw new Error('Invalid friends response.')
        }

        if (!cancelled) {
          setFriends(data)
        }
      }
      catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      }
      finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadFriends()

    return () => {
      cancelled = true
    }

  }, [])

  return (
    <aside className="space-y-5" aria-label={t('activitySidebar')}>

      <ProfileCard
        user={user}
        friendsCount={loading || error ? null : friends.length}
      />

      <FriendsSection
        friends={friends}
        loading={loading}
        error={error}
      />

    </aside>
  )
}

export default ActivitySidebar
