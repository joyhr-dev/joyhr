
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'employee' | 'hr_admin' | 'company_admin';
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, userRole, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (requiredRole && userRole?.role !== requiredRole) {
    // For role-based access, redirect to main app but let the app handle visibility
    if (!['hr_admin', 'company_admin'].includes(userRole?.role || '')) {
      return <Navigate to="/app" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;
