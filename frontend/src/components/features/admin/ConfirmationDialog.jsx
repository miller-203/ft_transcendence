export default function ConfirmationDialog({ title, message, confirmLabel = 'Confirm', onClose, onConfirm }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-action-title" className="w-full max-w-md rounded-2xl border border-admin-line bg-white p-6 shadow-2xl">
      <h2 id="confirm-action-title" className="mt-4 text-xl font-semibold tracking-tight text-admin-navy">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-admin-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2 border-t border-admin-mist pt-4">
        <button type="button" onClick={onClose} className="rounded-lg border border-admin-line px-4 py-2.5 text-sm font-semibold text-admin-navy transition hover:bg-admin-canvas">Cancel</button>
        <button type="button" onClick={onConfirm} className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800">{confirmLabel}</button>
      </div>
    </section>
  </div>
}
