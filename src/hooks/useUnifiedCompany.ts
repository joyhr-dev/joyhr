/**
 * Unified Company Hook
 * 
 * Automatically uses the correct company context based on DEV_MODE
 * This allows all components to work seamlessly in both dev and production
 */

import { DEV_MODE } from '@/config/dev.config';
import { useDevCompany } from '@/contexts/DevCompanyContext';
import { useCompanyContext as useProdCompany } from '@/contexts/CompanyContext';

export const useUnifiedCompany = () => {
  if (DEV_MODE) {
    return useDevCompany();
  } else {
    return useProdCompany();
  }
};

// Export as both names for compatibility
export { useUnifiedCompany as useCompanyContext };

