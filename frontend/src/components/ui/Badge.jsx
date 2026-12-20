const tones = new Set(['neutral', 'info', 'success', 'warning', 'danger'])

export default function Badge({ tone = 'neutral', className = '', children, ...props }) {
  const safeTone = tones.has(tone) ? tone : 'neutral'
  return <span className={`ds-badge ds-badge--${safeTone} ${className}`} {...props}>{children}</span>
}
