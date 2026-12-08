import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="ue-card px-8 py-6 text-center">
          <div className="w-8 h-8 rounded-full border-4 border-[#EDE9FE] border-t-[#7C5DFA] animate-spin mx-auto mb-3" />
          <p className="text-base font-semibold text-[#1E1E2E]">Loading UrbanEase...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
