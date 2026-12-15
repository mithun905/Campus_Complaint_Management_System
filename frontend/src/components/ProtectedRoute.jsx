import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import Spinner from './Spinner.jsx'

export function homeFor(user) {
  if (!user) return '/login'
  if (user.role === 'ADMIN') return '/admin'
  if (user.role === 'WORKER') return '/worker'
  return '/student'
}


/** role: 'STUDENT' | 'ADMIN'. Wrong-role users are redirected to their own dashboard. */
export default function ProtectedRoute({ role, children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner full />
  if (!user) return <Navigate to={role === 'ADMIN' ? '/admin/login' : '/login'} replace />
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />
  return children
}
