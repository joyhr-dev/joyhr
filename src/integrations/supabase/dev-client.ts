/**
 * Dev Mode Supabase Client
 * This wrapper ensures dev users have a valid session for database operations
 */
import { supabase } from './client';
import { DEV_MODE } from '@/config/dev.config';

// In dev mode, set up the client to bypass auth requirements
if (DEV_MODE) {
  console.log('🔧 Dev mode: Supabase client configured for development');
  
  // The anon key should work with our permissive RLS policies
  // No additional setup needed - the permissive policies handle everything
}

export { supabase };






