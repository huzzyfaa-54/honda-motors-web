// src/components/ProtectedRoute/ProtectedRoute.jsx
// Wrap a page with this to allow only logged-in users.
// Not logged in? -> send them to /login, and remember where they wanted to go.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/authContext';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
};

export default ProtectedRoute;
