import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

// <ProtectedRoute> = logged-in users; <ProtectedRoute adminOnly> = admins only
export default function ProtectedRoute({ adminOnly, children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Spinner full />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname + loc.search }} replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children || <Outlet />;
}
