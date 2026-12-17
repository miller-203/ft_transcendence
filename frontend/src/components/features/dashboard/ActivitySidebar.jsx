
import { useEffect, useState } from 'react'
import { apiRequest } from '../../../api/client'
import useAuth from '../../../hooks/useAuth'

function normalizeFriendsList(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.friends)) return payload.friends
  if (Array.isArray(payload?.data)) return payload.data
  return []
}


function FriendsSection() {
  const [friendsCount, setFriendsCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCancelled = false

    async function loadFriends() {
      try {
        const data = await apiRequest('/api/users/friends')

        if (isCancelled) return

        const friends = normalizeFriendsList(data)
        setFriendsCount(friends.length)
      } catch (err) {
        if (isCancelled) return
        setError(err.message || 'Unable to load friends.')
      } finally {
        if (!isCancelled) {
          setLoading(false)
        }
      }
    }

    loadFriends()

    return () => {
      isCancelled = true
    }
  }, [])

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">
          Friends
        </h2>

        {loading ? (
          <span className="text-sm text-slate-400">...</span>
        ) : error ? (
          <span className="text-sm text-rose-500">Unavailable</span>
        ) : (
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-bold text-indigo-700">
            {friendsCount}
          </span>
        )}
      </div>

      <p className="mt-2 text-sm text-slate-500">
        People connected with you on LearnHub.
      </p>
    </section>
  )
}

function ProfileCard({ user }) {
  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    user.username ||
    'Learner'

  return (
    <div className="rounded-2xl border border-admin-line bg-white p-5 shadow-sm">
      <div className="mt-4 flex flex-col items-center gap-3">
        <img
          src={user.avatar || '/avatars/avatar-1.svg'}
          alt=""
          className="h-12 w-12 rounded-full bg-admin-mist object-cover"
        />

        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-admin-navy">
            {displayName}
          </p>
          <p className="text-center text-sm text-admin-muted">
            @{user.username}
          </p>
        </div>
      </div>

      <p className="mt-4 line-clamp-3 text-xs leading-5 text-admin-muted">
        {user.bio || 'Keep learning, one lesson at a time.'}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-admin-mist pt-3 text-xs">
        <span className="text-sm text-admin-accent">
          {user.friends?.length || 0} Friends
        </span>

        <span className="font-bold text-admin-accent">
          {user.type || user.role}
        </span>
      </div>
    </div>
  )
}

function ActivitySidebar() {
  const { user } = useAuth()

  return (
    <aside className="space-y-5" aria-label="Activity sidebar">
      <ProfileCard user={user} />
      <FriendsSection />
    </aside>
  )
}

export default ActivitySidebar



// import { useEffect, useState } from 'react'
// import { apiRequest } from '../../../api/client'

// import useAuth from '../../../hooks/useAuth'

// function normalizeFriendsList(payload) {
//   if (Array.isArray(payload)) return payload
//   if (Array.isArray(payload?.friends)) return payload.friends
//   if (Array.isArray(payload?.data)) return payload.data
//   return []
// }

// function getFriendDisplayName(friend) {
//   const fullName = [friend.firstName, friend.lastName].filter(Boolean).join(' ').trim()
//   return fullName || friend.username || friend.email || 'User'
// }

// function getInitials(name) {
//   const parts = String(name || 'U')
//     .trim()
//     .split(/\s+/)
//     .filter(Boolean)
//   if (parts.length === 0) return 'U'
//   if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
//   return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
// }

// function FriendsSection() {
//   const [friends, setFriends] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState('')

//   useEffect(() => {
//     let isCancelled = false

//     async function loadFriends() {
//       setLoading(true)
//       setError('')

//       try {
//         const data = await apiRequest('/api/users/friends')
//         if (isCancelled) return
//         setFriends(normalizeFriendsList(data))
//       } catch (err) {
//         if (isCancelled) return
//         setFriends([])
//         setError(err.message || 'Unable to load friends from the server.')
//       } finally {
//         if (!isCancelled) {
//           setLoading(false)
//         }
//       }
//     }

//     loadFriends()

//     return () => {
//       isCancelled = true
//     }
//   }, [])

//   return (
//     <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//       <div className="mb-4 flex items-center justify-between">
//         <h2 className="text-base font-bold text-slate-900">Friends</h2>
//         <span className="text-xs font-medium text-slate-400">GET /api/users/friends</span>
//       </div>

//       {loading ? (
//         <p className="py-4 text-sm text-slate-500">Loading friends...</p>
//       ) : error ? (
//         <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs leading-5 text-rose-800">
//           {error}
//         </div>
//       ) : friends.length === 0 ? (
//         <p className="py-4 text-sm text-slate-500">No friends found in your account yet.</p>
//       ) : (
//         <ul className="space-y-3">
//           {friends.map((friend, index) => {
//             const target = friend.friend || friend
//             const name = getFriendDisplayName(target)
//             const key = friend.id || target.id || `${name}-${index}`
//             const online = Boolean(target.isOnline)

//             return (
//               <li
//                 key={key}
//                 className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-2.5"
//               >
//                 <div className="flex items-center gap-3">
//                   <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-800">
//                     {getInitials(name)}
//                     <span
//                       className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${
//                         online ? 'bg-emerald-500' : 'bg-slate-300'
//                       }`}
//                     />
//                   </div>
//                   <div>
//                     <p className="text-sm font-semibold text-slate-900">{name}</p>
//                     <p className="text-xs text-slate-500">
//                       {target.username ? `@${target.username}` : online ? 'Online' : 'Offline'}
//                     </p>
//                   </div>
//                 </div>
//               </li>
//             )
//           })}
//         </ul>
//       )}
//     </section>
//   )
// }

// function ProfileCard({ user }) {
//   const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'Learner'
//   return <div className="rounded-2xl border border-admin-line bg-white p-5 shadow-sm">
//     <div className="mt-4 flex flex-col items-center gap-3">
//       <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-12 w-12 rounded-full bg-admin-mist object-cover" />
//       <div className="min-w-0"><p className="truncate text-sm font-bold text-admin-navy">{displayName}</p><p className="text-center text-sm text-admin-muted">@{user.username}</p></div>
//     </div>
//     <p className="mt-4 line-clamp-3 text-xs leading-5 text-admin-muted">{user.bio || 'Keep learning, one lesson at a time.'}</p>
//     <div className="mt-4 flex items-center justify-between border-t border-admin-mist pt-3 text-xs"><span className="text-admin-muted text-sm text-admin-accent">{user.friends?.length || 0} Friends</span><span className="font-bold text-admin-accent">{user.type || user.role}</span></div>
//   </div>
// }

// function ActivitySidebar() {
//   // hadi khassha t9ad 
//   const {user} = useAuth()
//   // daroooriii
//   return (
//     <aside className="space-y-5" aria-label="Activity sidebar">
//       <ProfileCard user={user}/>
//       <FriendsSection />
//     </aside>
//   )
// }

// export default ActivitySidebar