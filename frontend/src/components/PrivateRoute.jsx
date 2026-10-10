import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // wait for /auth/me before deciding
  return user ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;
