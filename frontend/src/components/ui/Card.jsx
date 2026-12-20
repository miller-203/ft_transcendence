export default function Card({ as: Element = 'section', padding = 'comfortable', className = '', children, ...props }) {
  const spacing = padding === 'compact' ? 'compact' : 'comfortable'
  return (
    <Element className={`ds-card ds-card--${spacing} ${className}`} {...props}>
      {children}
    </Element>
  )
}
