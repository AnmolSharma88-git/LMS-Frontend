import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import Button from './Button.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import { Icon } from './Icon.jsx'

export default function PublicLayout() {
  const { user } = useAuth()

  return (
    <div className="public-site">
      <header className="public-nav">
        <Link className="public-brand" to="/" aria-label="Campusly home">
          <span className="brand-mark"><Icon name="graduation" size={20} /></span>
          <span className="brand-word">campusly<span>.</span></span>
        </Link>
        <nav className="public-nav-links" aria-label="Public navigation">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/courses">Courses</NavLink>
          <NavLink to="/faculty">Faculty</NavLink>
        </nav>
        <div className="public-nav-actions">
          <ThemeToggle />
          {user ? (
            <Button to="/dashboard" size="small">Go to workspace</Button>
          ) : (
            <Button to="/login" size="small">Log in</Button>
          )}
        </div>
      </header>
      <main className="public-main">
        <Outlet />
      </main>
      <footer className="public-footer">
        <Link className="public-brand" to="/">
          <span className="brand-mark"><Icon name="graduation" size={18} /></span>
          <span className="brand-word">campusly<span>.</span></span>
        </Link>
        <p>A thoughtful space for learning, teaching, and growing together.</p>
        <span>Campusly · Student management</span>
      </footer>
    </div>
  )
}
