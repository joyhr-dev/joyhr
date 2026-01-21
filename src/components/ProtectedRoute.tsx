
import { Navigate, useLocation } from 'react-router-dom';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'employee' | 'hr_admin' | 'company_admin';
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, userRole, loading } = useUnifiedAuth();
  const location = useLocation();

  console.log('ProtectedRoute check:', { 
    user: user?.id, 
    userRole: userRole?.role, 
    loading, 
    requiredRole,
    currentPath: location.pathname 
  });

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to auth if no user
  if (!user) {
    console.log('No user found, redirecting to auth');
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }

  // If user exists but no role is found yet, show loading (this handles the case where role fetch is delayed)
  if (!userRole) {
    console.log('User found but no role, showing loading...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Setting up your account...</p>
        </div>
      </div>
    );
  }

  // Check role requirements
  if (requiredRole && userRole?.role !== requiredRole) {
    console.log('User role mismatch:', { current: userRole?.role, required: requiredRole });
    // For role-based access, redirect to main app but let the app handle visibility
    if (!['hr_admin', 'company_admin'].includes(userRole?.role || '')) {
      return <Navigate to="/app" replace />;
    }
  }

  console.log('Access granted to protected route');
  return <>{children}</>;
};

export default ProtectedRoute;
