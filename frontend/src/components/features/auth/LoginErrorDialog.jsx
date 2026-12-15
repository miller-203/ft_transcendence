import { useEffect, useRef } from 'react'

export default function LoginErrorDialog({ title, message, onClose }) {
  const dialog = useRef(null)

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      aria-labelledby="login-error-title"
      aria-describedby="login-error-message"
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-admin-navy shadow-xl backdrop:bg-admin-navy/50"
    >
      <h2 id="login-error-title" className="text-xl font-bold text-rose-700">
        {title}
      </h2>
      <p id="login-error-message" className="mt-3 text-sm leading-6 text-admin-ink">
        {message}
      </p>
      <div className="mt-5 text-right">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-admin-blue px-5 py-2 text-sm font-semibold text-white hover:bg-admin-accent"
        >
          OK
        </button>
      </div>
    </dialog>
  )
}
