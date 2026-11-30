import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Sidebar from './Sidebar.jsx'

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function closeSidebar() {
    setSidebarOpen(false)
  }

  return (
    <div className="app-shell min-h-screen">
      <Sidebar open={sidebarOpen} onClose={closeSidebar} onNavigate={closeSidebar} />
      <div className="app-main">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="page-content flex-1">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>Made for people who make learning happen.</span>
          <span>Campusly <span className="footer-dot">·</span> Student management</span>
        </footer>
      </div>
    </div>
  )
}
