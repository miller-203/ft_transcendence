export default function AdminFeedback({ notice, error, busy, tab, load }) {
  return (
    <>
      {error && (
        <div
          role="alert"
          className="mb-4 flex justify-between gap-3 rounded-lg border border-red-200 bg-red-100 px-[15px] py-3 text-[13px] text-red-800"
        >
          <span>{error}</span>
          <button className="cursor-pointer border-0 bg-transparent font-bold" onClick={() => load()}>
            Retry
          </button>
        </div>
      )}
      {notice && (
        <div
          role={notice.failed ? 'alert' : 'status'}
          className={`mb-4 rounded-lg border px-[15px] py-3 text-[13px] ${notice.failed ? 'border-red-200 bg-red-100 text-red-800' : 'border-blue-200 bg-admin-mist text-admin-navy'}`}
        >
          {notice.message}
        </div>
      )}
      {busy && (
        <div className="mb-3 flex items-center gap-2 text-xs text-admin-ink">
          <span className="h-[13px] w-[13px] animate-spin rounded-full border-2 border-admin-line border-t-admin-blue" />{' '}
          Loading {tab.toLowerCase()}…
        </div>
      )}
    </>
  )
}
