import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/apiConfig.js'
import { useAuth } from '../context/useAuth.js'
import Button from './Button.jsx'
import { Icon } from './Icon.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const pageTitles = {
  '/dashboard': 'Overview',
  '/profile': 'My profile',
  '/admin/courses': 'Course management',
  '/admin/students': 'Student directory',
  '/admin/faculty': 'Faculty directory',
  '/faculty/courses': 'Course library',
  '/faculty/students': 'Student directory',
  '/student/courses': 'Course library',
}

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const isCourseDetails =
    /\/courses\/[^/]+$/.test(location.pathname) && !location.pathname.endsWith('/new')
  const title =
    pageTitles[location.pathname] ||
    (isCourseDetails
      ? 'Course details'
      : location.pathname.includes('/new')
        ? 'Create a record'
        : location.pathname.includes('/edit')
          ? 'Edit record'
          : 'Workspace')

  async function handleLogout() {
    setLoggingOut(true)
    setLogoutError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(getErrorMessage(error, 'Could not complete sign out. Please try again.'))
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-leading">
        <button
          type="button"
          className="icon-button mobile-menu-button"
          aria-label="Open navigation menu"
          onClick={onMenuClick}
        >
          <Icon name="menu" />
        </button>
        <div>
          <p className="topbar-eyebrow">Campusly workspace</p>
          <h1 className="topbar-title">{title}</h1>
        </div>
      </div>
      <div className="topbar-actions">
        {logoutError ? <span className="form-alert" role="alert">{logoutError}</span> : null}
        <ThemeToggle />
        <button
          className="profile-chip"
          type="button"
          onClick={() => navigate('/profile')}
          aria-label={`Open ${user?.name || 'your'} profile`}
        >
          <span className="avatar avatar--small">{user?.name?.slice(0, 1) || 'U'}</span>
          <span className="profile-chip-copy">
            <strong>{user?.name || 'User'}</strong>
            <small>{user?.role || 'member'}</small>
          </span>
          <Icon name="chevron" size={16} />
        </button>
        <Button
          variant="ghost"
          size="small"
          className="logout-button"
          icon="logout"
          aria-label="Sign out"
          loading={loggingOut}
          disabled={loggingOut}
          onClick={handleLogout}
        >
          <span className="logout-label">Sign out</span>
        </Button>
      </div>
    </header>
  )
}