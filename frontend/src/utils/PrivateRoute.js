import { Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';

function PrivateRoute({ children }) {
  const { token, loading } = useContext(AuthContext);

  if (loading) return <Loader />; // ✅ wait before checking

  if (!token) {
    return <Navigate to="/" />;
  }

  return children;
}

export default PrivateRoute;