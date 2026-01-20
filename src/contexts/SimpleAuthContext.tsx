import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Simplified user interface
interface SimpleUser {
  id: string;
  email: string;
  role: 'system_admin' | 'company_admin' | 'hr_admin' | 'employee';
  companyId?: string;
  companyName?: string;
}

interface SimpleAuthContextType {
  user: SimpleUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const SimpleAuthContext = createContext<SimpleAuthContextType | undefined>(undefined);

export const SimpleAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<SimpleUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Single function to determine user role and company
  const determineUserRole = async (authUser: User): Promise<SimpleUser | null> => {
    try {
      console.log('🔍 Determining role for user:', authUser.id);

      // For now, use a simple hardcoded approach to get unstuck
      // TODO: Replace with proper database queries once Supabase is stable
      
      // Check if this is the known system admin user
      if (authUser.email === 'system@joyhr.com') {
        console.log('✅ System admin found (hardcoded)');
        return {
          id: authUser.id,
          email: authUser.email!,
          role: 'system_admin'
        };
      }

      // For other users, try a simple database query with timeout
      try {
        const queryPromise = supabase
          .from('user_roles')
          .select('role, company_id')
          .eq('user_id', authUser.id)
          .limit(1)
          .maybeSingle();

        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Query timeout')), 5000);
        });

        const { data: userRoles, error: userRolesError } = await Promise.race([
          queryPromise,
          timeoutPromise
        ]) as any;

        if (userRoles && !userRolesError) {
          console.log('✅ User role found:', userRoles.role);
          return {
            id: authUser.id,
            email: authUser.email!,
            role: userRoles.role as any,
            companyId: userRoles.company_id,
            companyName: 'Company' // Simplified for now
          };
        }
      } catch (queryError) {
        console.log('⚠️ Database query failed, using fallback');
      }

      // Fallback: create a basic employee role
      console.log('⚠️ Using fallback role assignment');
      return {
        id: authUser.id,
        email: authUser.email!,
        role: 'employee'
      };

    } catch (error) {
      console.error('Error determining user role:', error);
      return null;
    }
  };

  // Initialize auth state
  const initializeAuth = async () => {
    try {
      setLoading(true);
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        const userData = await determineUserRole(session.user);
        setUser(userData);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Sign in function
  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        return { success: false, error: error.message };
      }

      if (data.user) {
        const userData = await determineUserRole(data.user);
        setUser(userData);
        
        if (userData) {
          toast({
            title: "Welcome back!",
            description: `Signed in as ${userData.email}`,
          });
          return { success: true };
        } else {
          return { success: false, error: 'No role assigned to this user' };
        }
      }

      return { success: false, error: 'Sign in failed' };
    } catch (error) {
      console.error('Sign in error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    } finally {
      setLoading(false);
    }
  };

  // Sign out function
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      toast({
        title: "Signed out",
        description: "You have been signed out successfully.",
      });
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // Refresh user data
  const refreshUser = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (authUser) {
      const userData = await determineUserRole(authUser);
      setUser(userData);
    }
  };

  // Listen for auth changes
  useEffect(() => {
    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (event === 'SIGNED_IN' && session?.user) {
        const userData = await determineUserRole(session.user);
        setUser(userData);
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const value: SimpleAuthContextType = {
    user,
    loading,
    signIn,
    signOut,
    refreshUser,
  };

  return (
    <SimpleAuthContext.Provider value={value}>
      {children}
    </SimpleAuthContext.Provider>
  );
};

export const useSimpleAuth = () => {
  const context = useContext(SimpleAuthContext);
  if (context === undefined) {
    throw new Error('useSimpleAuth must be used within a SimpleAuthProvider');
  }
  return context;
};
