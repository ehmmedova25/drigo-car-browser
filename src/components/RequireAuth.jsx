import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';

// Redirects to sign-in, remembering where the user was headed (in router
// state, not the URL) so sign-in can send them back afterwards.
export function RequireAuth({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}
