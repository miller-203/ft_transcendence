import { useEffect, useRef } from 'react'

export default function BannedDialog({ onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      aria-labelledby="ban-title"
      aria-describedby="ban-message"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-admin-navy shadow-xl backdrop:bg-admin-navy/50"
    >
      <h2 id="ban-title" className="text-xl font-bold text-rose-700">Your account is banned</h2>
      <p id="ban-message" className="mt-3 text-sm leading-6 text-admin-ink">
        You can’t sign in to LearnHub. If you think this is a mistake, contact an administrator.
      </p>
      <div className="mt-5 text-right">
        <button type="button" onClick={onClose} className="rounded-lg bg-admin-blue px-5 py-2 text-sm font-semibold text-white hover:bg-admin-accent">
          OK
        </button>
      </div>
    </dialog>
  )
}
