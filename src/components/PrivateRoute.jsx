import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { ErrorState, PageLoader } from './Feedback.jsx'

export default function PrivateRoute({ roles }) {
  const { user, loading, loadError, retryLoadUser } = useAuth()
  const location = useLocation()

  if (loading) return <PageLoader />
  if (loadError) {
    return (
      <main className="auth-loading-page">
        <ErrorState message={loadError} onRetry={retryLoadUser} />
      </main>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}