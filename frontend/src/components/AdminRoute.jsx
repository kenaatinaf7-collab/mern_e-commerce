import { Navigate } from 'react-router-dom';

function AdminRoute({ children }) {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem('user'));
  } catch {
    user = null;
  }

  const isAdmin = user && (user.role === 'admin' || user.isAdmin === true);
  return isAdmin ? children : <Navigate to="/" replace />;
}

export default AdminRoute;