export default function ProfileCard({ user }) {
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'Learner'
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="mt-4 flex flex-col items-center gap-3">
      <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-12 w-12 rounded-full bg-violet-50 object-cover" />
      <div className="min-w-0"><p className="truncate text-sm font-bold text-slate-900">{displayName}</p></div>
    </div>
    <p className="mt-4 line-clamp-3 text-xs leading-5 text-slate-500">{user.bio || 'Keep learning, one lesson at a time.'}</p>
    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs"><span className="text-slate-500 text-sm text-violet-700">{user.friends?.length || 0} Friends</span><span className="font-bold text-violet-700">{user.type || 'ADMIN'}</span></div>
  </div>
}