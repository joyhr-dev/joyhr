import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const DevBanner = () => {
  return (
    <Alert className="border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 rounded-none border-x-0 border-t-0">
      <AlertCircle className="h-4 w-4 text-yellow-600" />
      <AlertDescription className="text-yellow-800 dark:text-yellow-200 font-medium">
        🚀 <strong>Development Mode Active</strong> - Authentication is bypassed. 
        Switch users with the selector or disable in <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">src/config/dev.config.ts</code>
      </AlertDescription>
    </Alert>
  );
};






