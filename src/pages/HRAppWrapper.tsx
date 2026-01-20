import React from 'react';
import { AuthProvider } from '@/contexts/AuthContext';
import { CompanyProvider } from '@/contexts/CompanyContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { NotificationsProvider } from '@/contexts/NotificationsContext';
import { LeavePolicyProvider } from '@/contexts/LeavePolicyContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import HRApp from './HRApp';

// Wrapper component that bridges the new simplified contexts with the old HRApp
const HRAppWrapper = () => {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <NotificationsProvider>
              <CompanyProvider>
                <LeavePolicyProvider>
                  <HRApp />
                </LeavePolicyProvider>
              </CompanyProvider>
            </NotificationsProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
};

export default HRAppWrapper;
