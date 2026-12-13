import { useEffect, useState } from 'react'
import { API_URL } from '../../../config/env'

export default function RightNavbar({ user }) {
  const [friends, setFriends] = useState([])

  useEffect(() => {
    let active = true
    fetch(`${API_URL}/api/users/friends`, { credentials: 'include' })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => { if (active && Array.isArray(data)) setFriends(data) })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'Learner'
  return <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-[10px] font-extrabold tracking-[.18em] text-slate-400">YOUR PROFILE</p>
      <div className="mt-4 flex items-center gap-3">
        <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-12 w-12 rounded-full bg-violet-50 object-cover" />
        <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{displayName}</p><p className="truncate text-xs text-slate-500">@{user.username || 'learner'}</p></div>
      </div>
      <p className="mt-4 line-clamp-3 text-xs leading-5 text-slate-500">{user.bio || 'Keep learning, one lesson at a time.'}</p>
      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs"><span className="text-slate-500">Account</span><span className="font-bold text-violet-700">{user.type || 'LEARNER'}</span></div>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between"><h2 className="text-sm font-bold">Friends</h2><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500">{friends.length}</span></div>
      {friends.length ? <ul className="mt-4 space-y-3">{friends.map((friend) => <li key={friend.id} className="flex items-center gap-3"><img src={friend.avatar || '/avatars/avatar-1.svg'} alt="" className="h-9 w-9 rounded-full bg-slate-100 object-cover" /><div className="min-w-0"><p className="truncate text-sm font-semibold">{friend.name || friend.username}</p><p className="text-xs text-slate-400">@{friend.username}</p></div><span className="ml-auto h-2 w-2 rounded-full bg-emerald-400" /></li>)}</ul> : <p className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">Your friend list will show here when you connect with other learners.</p>}
    </section>
  </aside>
}
