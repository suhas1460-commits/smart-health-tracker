import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth()

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-accent-500/30 border-t-accent-500 rounded-full animate-spin"></div>
        <p className="text-sm text-surface-400 font-medium">Loading...</p>
      </div>
    </div>
  )

  return token ? children : <Navigate to="/login" />
}

export default PrivateRoute
