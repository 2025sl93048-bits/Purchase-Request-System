import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedDepts }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (allowedDepts && !allowedDepts.includes(user.department)) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
