import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { Icon } from './Icon.jsx'

const navigationByRole = {
  admin: [
    { to: '/dashboard', label: 'Overview', icon: 'home' },
    { to: '/admin/courses', label: 'Courses', icon: 'book' },
    { to: '/admin/students', label: 'Students', icon: 'users' },
    { to: '/admin/faculty', label: 'Faculty', icon: 'graduation' },
  ],
  faculty: [
    { to: '/dashboard', label: 'Overview', icon: 'home' },
    { to: '/faculty/courses', label: 'Course library', icon: 'book' },
    { to: '/faculty/students', label: 'Students', icon: 'users' },
  ],
  student: [
    { to: '/dashboard', label: 'Overview', icon: 'home' },
    { to: '/student/courses', label: 'Course library', icon: 'book' },
  ],
}

export default function Sidebar({ open, onNavigate, onClose }) {
  const { user } = useAuth()
  const navigation = navigationByRole[user?.role] || []

  return (
    <>
      {open ? <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} /> : null}
      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-mark"><Icon name="graduation" size={20} /></span>
          <span className="brand-word">campusly<span>.</span></span>
          <button type="button" className="icon-button sidebar-close" aria-label="Close navigation" onClick={onClose}>
            <Icon name="close" size={19} />
          </button>
        </div>

        <div className="workspace-switcher">
          <span className="workspace-icon"><Icon name="book" size={17} /></span>
          <span><strong>Learning hub</strong><small>Student management</small></span>
          <Icon name="chevron" size={15} />
        </div>

        <div className="nav-section-label">Workspace</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              onClick={onNavigate}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.label === 'Students' && user?.role === 'admin' ? <span className="nav-dot" /> : null}
            </NavLink>
          ))}
          <NavLink
            to="/profile"
            onClick={onNavigate}
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
          >
            <Icon name="user" size={19} />
            <span>My profile</span>
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <span className="promo-icon"><Icon name="spark" size={18} /></span>
            <strong>Your campus, connected.</strong>
            <p>A calmer way to keep learning moving forward.</p>
          </div>
          <div className="sidebar-user">
            <span className="avatar">{user?.name?.slice(0, 1) || 'U'}</span>
            <span className="sidebar-user-copy">
              <strong>{user?.name || 'Campus user'}</strong>
              <small>{user?.role || 'member'}</small>
            </span>
            <span className="presence-dot" title="Signed in" />
          </div>
        </div>
      </aside>
    </>
  )
}