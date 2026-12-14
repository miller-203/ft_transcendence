export default function ConfirmationDialog({ title, message, confirmLabel = 'Confirm', onClose, onConfirm }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section role="alertdialog" aria-modal="true" aria-labelledby="confirm-action-title" className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl">
      <div className="grid h-11 w-11 place-items-center rounded-xl bg-neutral-100 text-lg text-neutral-800">?</div>
      <h2 id="confirm-action-title" className="mt-4 text-xl font-semibold tracking-tight text-neutral-950">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-neutral-600">{message}</p>
      <div className="mt-6 flex justify-end gap-2 border-t border-neutral-100 pt-4">
        <button type="button" onClick={onClose} className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50">Cancel</button>
        <button type="button" onClick={onConfirm} className="rounded-lg bg-neutral-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800">{confirmLabel}</button>
      </div>
    </section>
  </div>
}
