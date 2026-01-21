import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { DevAuthProvider } from '@/contexts/DevAuthContext';
import { DevCompanyProvider } from '@/contexts/DevCompanyContext';
import { NotificationsProvider } from '@/contexts/NotificationsContext';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import Index from '@/pages/Index';
import Auth from '@/pages/Auth';
import HRApp from '@/pages/HRApp';
import AdminApp from '@/pages/AdminApp';
import EmployeeRegistration from '@/pages/EmployeeRegistration';
import Settings from '@/pages/Settings';
import NotFound from '@/pages/NotFound';
import { UserSwitcher } from '@/components/dev/UserSwitcher';
import { DevBanner } from '@/components/dev/DevBanner';
import { DEV_CONFIG } from '@/config/dev.config';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });

const DevProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useUnifiedAuth();
  
  // Don't block UI with loading screen - show app immediately if user exists
  // Loading state is only for initial checks, not for blocking the app
  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }
  
  // If no user and not loading, redirect to auth
  if (!user && !loading) {
    return <Navigate to="/auth" replace />;
  }
  
  // If user exists (even if loading), show the app
  return <>{children}</>;
};

const DevRootRoute = () => {
  const { user } = useUnifiedAuth();
  if (user) return <Navigate to="/app" replace />;
  return <Index />;
};

function DevAppContent() {
  return (
    <div className="relative">
      {DEV_CONFIG.showDevBanner && <DevBanner />}
      <Router>
        {DEV_CONFIG.showUserSwitcher && (<div className="fixed top-4 right-4 z-50"><UserSwitcher /></div>)}
        <Routes>
          <Route path="/" element={<DevRootRoute />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/register" element={<EmployeeRegistration />} />
          <Route path="/app" element={<DevProtectedRoute><HRApp /></DevProtectedRoute>} />
          <Route path="/admin" element={<DevProtectedRoute><AdminApp /></DevProtectedRoute>} />
          <Route path="/settings" element={<DevProtectedRoute><Settings /></DevProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </div>
  );
}

function DevApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <DevAuthProvider>
            <DevCompanyProvider>
              <NotificationsProvider>
                <TooltipProvider>
                  <Toaster />
                  <Sonner />
                  <DevAppContent />
                </TooltipProvider>
              </NotificationsProvider>
            </DevCompanyProvider>
          </DevAuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default DevApp;
