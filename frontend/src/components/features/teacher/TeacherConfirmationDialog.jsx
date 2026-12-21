import { useLanguage } from '../../../context/LanguageContext'
import { useState } from 'react'
import Modal from '../../ui/Modal'
import Button from '../../ui/Button'
export default function TeacherConfirmationDialog({
  title, message, confirmLabel, onClose, onConfirm,
  busy: externalBusy, error = '',
}) {
  const [localBusy, setLocalBusy] = useState(false)
  const { t } = useLanguage()
  const busy = externalBusy ?? localBusy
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
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-2 border-t border-admin-mist pt-4">
        <Button
          type="button"
          disabled={busy}
          onClick={onClose}
          variant="secondary"
        >
          {t('cancel')}
        </Button>
        <Button
          type="button"
          disabled={busy}
          onClick={() => {
            if (busy) return
            if (externalBusy === undefined) setLocalBusy(true)
            onConfirm()
          }}
          variant="danger"
        >
          {confirmLabel ?? t('confirm')}
        </Button>
      </div>
    </Modal>
  )
}
