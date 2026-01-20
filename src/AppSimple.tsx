import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { SimpleAuthProvider } from '@/contexts/SimpleAuthContext';
import { SimpleCompanyProvider } from '@/contexts/SimpleCompanyContext';
import { useSimpleAuth } from '@/contexts/SimpleAuthContext';
import SimpleAuth from '@/pages/SimpleAuth';
import SimpleHRApp from '@/pages/SimpleHRApp';
import HRAppWrapper from '@/pages/HRAppWrapper';

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useSimpleAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/auth" replace />;
};

// Main App Component
function AppContent() {
  return (
    <Router>
      <Routes>
        <Route path="/auth" element={<SimpleAuth />} />
        <Route 
          path="/hr" 
          element={
            <ProtectedRoute>
              <SimpleHRApp />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/app" 
          element={
            <ProtectedRoute>
              <HRAppWrapper />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </Router>
  );
}

// App with Providers
function AppSimple() {
  return (
    <SimpleAuthProvider>
      <SimpleCompanyProvider>
        <AppContent />
      </SimpleCompanyProvider>
    </SimpleAuthProvider>
  );
}

export default AppSimple;
