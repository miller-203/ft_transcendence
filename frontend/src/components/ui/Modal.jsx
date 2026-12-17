import { useEffect, useState } from 'react'

export default function Modal({ titleId, onClose, busy, children, role = 'dialog', className = '' }) {
  const [panel, setPanel] = useState(null)
  useEffect(() => {
    if (!panel) return
    const previous = document.activeElement
    panel.focus()
    return () => previous?.focus()
  }, [panel])

  function handleKey(event) {
    if (event.key === 'Escape' && !busy) onClose()
    if (event.key !== 'Tab') return
    const controls = panel.querySelectorAll('button:enabled,input:enabled,select:enabled,textarea:enabled')
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.target === panel || event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const next = event.shiftKey ? last : first
      next?.focus()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (!busy && event.target === event.currentTarget) onClose()
      }}
    >
      <section
        ref={setPanel}
        tabIndex={-1}
        onKeyDown={handleKey}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        className={`max-h-[calc(100svh-36px)] w-full overflow-auto rounded-2xl border border-admin-line bg-white shadow-2xl outline-none ${className}`}
      >
        {children}
      </section>
    </div>
  )
}
