import { Navigate, useLocation } from 'react-router-dom'

export function ProtectedRoute({ children, allowedRoles }) {
  const location = useLocation()
  const token = localStorage.getItem('access_token')
  const rawUser = localStorage.getItem('user')
  const user = rawUser ? JSON.parse(rawUser) : null

  // Visiteur non connecté -> redirigé vers /login en mémorisant la page demandée
  if (!token || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: 'Connectez-vous pour accéder à ce cours.',
        }}
      />
    )
  }

  // Connecté mais rôle insuffisant -> retour au catalogue
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  return children
}