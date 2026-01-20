/**
 * Unified Auth Hook
 * 
 * Automatically uses the correct auth context based on DEV_MODE
 * This allows all components to work seamlessly in both dev and production
 */

import { DEV_MODE } from '@/config/dev.config';
import { useDevAuth } from '@/contexts/DevAuthContext';
import { useAuth as useProdAuth } from '@/contexts/AuthContext';

export const useUnifiedAuth = () => {
  if (DEV_MODE) {
    return useDevAuth();
  } else {
    return useProdAuth();
  }
};

// Export as default useAuth for easy drop-in replacement
export { useUnifiedAuth as useAuth };

