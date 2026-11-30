import Button from './Button.jsx'
import { Icon } from './Icon.jsx'

export function LoadingState({ label = 'Loading your workspace…' }) {
  return (
    <div className="feedback-card" role="status">
      <span className="loading-mark" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="feedback-card feedback-card--error" role="alert">
      <span className="feedback-icon"><Icon name="alert" size={18} /></span>
      <div className="feedback-copy">
        <strong>We couldn’t load this information</strong>
        <span>{message}</span>
      </div>
      {onRetry ? <Button variant="secondary" size="small" onClick={onRetry}>Try again</Button> : null}
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon"><Icon name="search" size={22} /></span>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  )
}

export function PageLoader() {
  return (
    <div className="page-loader" role="status">
      <span className="loading-mark" />
      <span>Preparing your workspace</span>
    </div>
  )
}
