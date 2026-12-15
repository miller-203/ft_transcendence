export default function ProfileCard({ user }) {
  const displayName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username || 'Learner'
  return <div className="rounded-2xl border border-admin-line bg-white p-5 shadow-sm">
    <div className="mt-4 flex flex-col items-center gap-3">
      <img src={user.avatar || '/avatars/avatar-1.svg'} alt="" className="h-12 w-12 rounded-full bg-admin-mist object-cover" />
      <div className="min-w-0"><p className="truncate text-sm font-bold text-admin-navy">{displayName}</p><p className="text-center text-sm text-admin-muted">@{user.username}</p></div>
    </div>
    <p className="mt-4 line-clamp-3 text-xs leading-5 text-admin-muted">{user.bio || 'Keep learning, one lesson at a time.'}</p>
    <div className="mt-4 flex items-center justify-between border-t border-admin-mist pt-3 text-xs"><span className="text-admin-muted text-sm text-admin-accent">{user.friends?.length || 0} Friends</span><span className="font-bold text-admin-accent">{user.type || user.role}</span></div>
  </div>
}