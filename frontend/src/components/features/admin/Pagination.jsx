import { buttonClass } from './tableStyles'
export default function Pagination({ page, setPage, busy, hasNext }) {
  return (
    <div className="mt-[14px] flex items-center justify-end gap-2.5">
      <button
        disabled={page <= 1 || busy}
        onClick={() => setPage((value) => value - 1)}
        className={buttonClass}
      >
        ← Previous
      </button>
      <span className="text-[11px] text-admin-ink">Page {page}</span>
      <button
        disabled={!hasNext || busy}
        onClick={() => setPage((value) => value + 1)}
        className={buttonClass}
      >
        Next →
      </button>
    </div>
  )
}
