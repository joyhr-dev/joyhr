
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Profile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  department?: string;
  position?: string;
  avatar_url?: string;
  phone?: string;
  employee_id?: string;
  hire_date?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

interface UserRole {
  id: string;
  user_id: string;
  role: 'employee' | 'hr_admin' | 'company_admin' | 'system_admin';
  assigned_at: string;
  assigned_by?: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  userRole: UserRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: any }>;
  signUp: (email: string, password: string, firstName: string, lastName: string) => Promise<{ error?: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isFetchingRole, setIsFetchingRole] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchProfile = async (userId: string) => {
    try {
      console.log('Fetching profile for user:', userId);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return;
      }

      console.log('Profile fetched:', data);
      setProfile(data);
    } catch (error) {
      console.error('Profile fetch failed:', error);
    }
  };

  const fetchUserRole = async (userId: string) => {
    if (isFetchingRole) {
      console.log('Already fetching role, skipping...');
      return;
    }
    
    setIsFetchingRole(true);
    try {
      console.log('🔍 fetchUserRole called with userId:', userId);
      console.log('🔍 Current user state:', user?.id);
      console.log('🔍 Current session user:', (await supabase.auth.getSession()).data.session?.user?.id);
      
      // Add a small delay to ensure session is established
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Verify the user session is still valid
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || session.user.id !== userId) {
        console.log('Session not valid or user ID mismatch, skipping role fetch');
        return;
      }

      // Verify the user exists in auth.users table
      const { data: authUser, error: authError } = await supabase.auth.getUser();
      if (authError || !authUser.user) {
        console.error('User not found in auth.users, signing out:', authError);
        await supabase.auth.signOut();
        return;
      }
      
      // First, check if user is a system admin
      console.log('🔍 Checking system admin role for user:', userId);
      const { data: systemAdminData, error: systemAdminError } = await supabase
        .from('system_admin_roles')
        .select('*')
        .eq('user_id', userId);

      console.log('System admin data:', systemAdminData);
      console.log('System admin error:', systemAdminError);

      if (systemAdminData && systemAdminData.length > 0) {
        console.log('✅ System admin role found:', systemAdminData[0]);
        setUserRole({ ...systemAdminData[0], role: 'system_admin' });
        return;
      }

      if (systemAdminError) {
        console.error('Error checking system admin role:', systemAdminError);
      } else {
        console.log('⚠️  No system admin role found, continuing to user_roles check...');
      }

      // If not system admin, check for regular user role
      const { data: userRoles, error } = await supabase
        .from('user_roles')
        .select('*')
        .eq('user_id', userId);

      if (error) {
        console.error('Error fetching user role:', error);
        return;
      }

      // If user has roles, use the first one
      if (userRoles && userRoles.length > 0) {
        console.log('User role fetched:', userRoles[0]);
        setUserRole(userRoles[0]);
        return;
      }

      // If no role found, create a default employee role
      console.log('No role found, creating default employee role');
      
      // Double-check if this is a system admin user before creating default role
      const { data: doubleCheckSystemAdmin } = await supabase
        .from('system_admin_roles')
        .select('user_id')
        .eq('user_id', userId);
      
      if (doubleCheckSystemAdmin && doubleCheckSystemAdmin.length > 0) {
        console.log('User is a system admin, not creating default role');
        setUserRole({ user_id: userId, role: 'system_admin' });
        return;
      }
      
      // First, get the sample company
      const { data: sampleCompany, error: companyError } = await supabase
        .from('companies')
        .select('id')
        .eq('code', 'SAMPLE001')
        .single();

      if (companyError) {
        console.error('Error fetching sample company:', companyError);
        return;
      }

      // Check if user already has a role for this company
      const { data: existingRoleCheck, error: checkError } = await supabase
        .from('user_roles')
        .select('*')
        .eq('user_id', userId)
        .eq('company_id', sampleCompany.id)
        .single();

      if (existingRoleCheck) {
        console.log('User already has a role for this company:', existingRoleCheck);
        setUserRole(existingRoleCheck);
        return;
      }

      // Create new role
      const { data: newRole, error: createError } = await supabase
        .from('user_roles')
        .insert([{ 
          user_id: userId, 
          company_id: sampleCompany.id,
          role: 'employee' 
        }])
        .select()
        .single();

          if (createError) {
            console.error('Error creating default role:', createError);
            console.error('Error details:', {
              code: createError.code,
              message: createError.message,
              details: createError.details,
              hint: createError.hint
            });
            return;
          }
          
          console.log('Default role created:', newRole);
          setUserRole(newRole);
    } catch (error) {
      console.error('User role fetch failed:', error);
    } finally {
      setIsFetchingRole(false);
    }
  };

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      console.log('Initial session:', session?.user?.id || 'No session');
      
              if (session?.user) {
          console.log('🔍 Setting user and fetching data for:', session.user.id);
          setUser(session.user);
          await Promise.all([
            fetchProfile(session.user.id),
            fetchUserRole(session.user.id)
          ]);
        }
      setLoading(false);
    };

    getInitialSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id || 'No user');
        
        setUser(session?.user ?? null);
        
        if (session?.user) {
          console.log('🔍 Auth state change - fetching data for:', session.user.id);
          // Use setTimeout to avoid blocking the auth state change
          setTimeout(async () => {
            await Promise.all([
              fetchProfile(session.user.id),
              fetchUserRole(session.user.id)
            ]);
          }, 0);
        } else {
          setProfile(null);
          setUserRole(null);
        }
        
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast({
          title: "Sign In Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Welcome back!",
          description: "You have successfully signed in.",
        });
      }

      return { error };
    } catch (error: any) {
      const errorMessage = error?.message || 'An unexpected error occurred';
      toast({
        title: "Sign In Error",
        description: errorMessage,
        variant: "destructive",
      });
      return { error };
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      setLoading(true);
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      });

      if (error) {
        toast({
          title: "Sign Up Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Account Created!",
          description: "Please check your email to verify your account.",
        });
      }

      return { error };
    } catch (error: any) {
      const errorMessage = error?.message || 'An unexpected error occurred';
      toast({
        title: "Sign Up Error",
        description: errorMessage,
        variant: "destructive",
      });
      return { error };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      setUserRole(null);
      
      toast({
        title: "Signed Out",
        description: "You have been successfully signed out.",
      });
    } catch (error: any) {
      console.error('Sign out error:', error);
      toast({
        title: "Sign Out Error",
        description: "There was an error signing you out.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    profile,
    userRole,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
