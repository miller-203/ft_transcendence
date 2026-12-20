const variants = new Set(['primary', 'secondary', 'danger', 'ghost'])

export default function Button({ variant = 'primary', className = '', type = 'button', children, ...props }) {
  const safeVariant = variants.has(variant) ? variant : 'primary'
  return (
    <button type={type} className={`ds-button ds-button--${safeVariant} ${className}`} {...props}>
      {children}
    </button>
  )
}
