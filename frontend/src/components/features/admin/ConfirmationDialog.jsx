import { useLanguage } from '../../../context/LanguageContext'
import { useState } from 'react'
import Modal from '../../ui/Modal'
import Button from '../../ui/Button'
export default function ConfirmationDialog({ title, message, confirmLabel = 'Confirm', onClose, onConfirm }) {
  const { t, tr } = useLanguage()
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
        {tr(title)}
      </h2>
      <p className="mt-2 text-sm leading-6 text-admin-muted">{tr(message)}</p>
      <div className="mt-6 flex justify-end gap-2 border-t border-admin-mist pt-4">
        <Button
          type="button"
          disabled={busy}
          onClick={onClose}
          variant="secondary"
        >
          Cancel
        </Button>
        <Button
          {t('cancel')}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setBusy(true)
            onConfirm()
          }}
          variant="danger"
        >
          {tr(confirmLabel)}
        </button>
      </div>
    </Modal>
  )
}
