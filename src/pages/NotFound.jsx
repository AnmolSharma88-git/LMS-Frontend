import Button from '../components/Button.jsx'
import { Icon } from '../components/Icon.jsx'

export default function NotFound() {
  return (
    <main className="not-found-page">
      <span className="not-found-icon"><Icon name="search" size={30} /></span>
      <span className="section-kicker">Page not found</span>
      <h1>This page took a<br />different route.</h1>
      <p>The link may be out of date, or you may not have access to this page.</p>
      <Button to="/" icon="arrowLeft">Back to workspace</Button>
    </main>
  )
}
