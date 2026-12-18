import { useState } from 'react'
import Modal from '../../ui/Modal'
export default function ConfirmationDialog({ title, message, confirmLabel = 'Confirm', onClose, onConfirm }) {
  const [busy, setBusy] = useState(false)
  return (
    <Modal
      role="alertdialog"
      titleId="confirm-action-title"
      busy={busy}
      onClose={onClose}
      className="max-w-md p-6"
    >
      <h2 id="confirm-action-title" className="mt-4 text-xl font-semibold tracking-tight text-admin-navy">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-admin-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2 border-t border-admin-mist pt-4">
        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          className="rounded-lg border border-admin-line px-4 py-2.5 text-sm font-semibold text-admin-navy transition hover:bg-admin-canvas"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true)
            onConfirm()
          }}
          className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-800"
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
