import { useId } from 'react'

export default function SelectField({ id: providedId, label, hint, error, className = '', wrapperClassName = '', children, ...selectProps }) {
  const generatedId = useId()
  const id = providedId || generatedId
  const messageId = `${id}-${error ? 'error' : 'hint'}`
  const message = error || hint

  return (
    <div className={`ds-field ${wrapperClassName}`}>
      <label className="ds-field__label" htmlFor={id}>{label}</label>
      <select
        {...selectProps}
        id={id}
        className={`ds-control ${className}`}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={message ? messageId : selectProps['aria-describedby']}
      >
        {children}
      </select>
      {message && <p id={messageId} className={error ? 'text-sm text-red-700' : 'text-sm text-slate-600'}>{message}</p>}
    </div>
  )
}
