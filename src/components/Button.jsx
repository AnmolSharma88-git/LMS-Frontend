import { Link } from 'react-router-dom'
import { Icon } from './Icon.jsx'

export default function Button({
  children,
  to,
  variant = 'primary',
  size = 'medium',
  type = 'button',
  loading = false,
  disabled = false,
  icon,
  className = '',
  ...props
}) {
  const classes = `button button--${variant} button--${size} inline-flex items-center justify-center gap-2 ${className}`.trim()
  const content = (
    <>
      {loading ? <span className="button-spinner" aria-hidden="true" /> : null}
      {!loading && icon ? <Icon name={icon} size={16} /> : null}
      {children}
    </>
  )

  if (to) {
    return <Link className={classes} to={to} {...props}>{content}</Link>
  }

  return (
    <button className={classes} type={type} disabled={disabled || loading} {...props}>
      {content}
    </button>
  )
}