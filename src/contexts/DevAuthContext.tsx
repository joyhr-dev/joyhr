import React, { createContext, useContext, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { DEV_MODE } from '@/config/dev.config';

interface DevUser {
  id: string;
  email: string;
  role: 'system_admin' | 'company_admin' | 'hr_admin' | 'employee';
  first_name?: string;
  last_name?: string;
  companyId?: string;
  companyName?: string;
  avatar_url?: string;
  phone?: string;
  employee_id?: string;
  department?: string;
  position?: string;
  status?: string;
}

export const DEV_USERS: DevUser[] = [
  { id: '00000000-0000-0000-0000-000000000001', email: 'admin@joyhr.dev', role: 'system_admin', first_name: 'System', last_name: 'Administrator', department: 'Administration', position: 'System Administrator', status: 'active' },
  { id: '00000000-0000-0000-0000-000000000002', email: 'company@joyhr.dev', role: 'company_admin', first_name: 'Company', last_name: 'Admin', department: 'Management', position: 'Company Administrator', status: 'active' },
  { id: '00000000-0000-0000-0000-000000000003', email: 'hr@joyhr.dev', role: 'hr_admin', first_name: 'HR', last_name: 'Manager', department: 'Human Resources', position: 'HR Manager', status: 'active' },
  { id: '00000000-0000-0000-0000-000000000004', email: 'employee@joyhr.dev', role: 'employee', first_name: 'John', last_name: 'Employee', department: 'Engineering', position: 'Software Engineer', status: 'active' },
];

interface DevAuthContextType {
  user: DevUser | null;
  profile: DevUser | null;
  userRole: { role: DevUser['role'] } | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: { message: string } }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  switchDevUser: (userId: string) => void;
  availableDevUsers: DevUser[];
}

const DevAuthContext = createContext<DevAuthContextType | undefined>(undefined);

export const DevAuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<DevUser | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const switchDevUser = (userId: string) => {
    const newUser = DEV_USERS.find(u => u.id === userId);
    if (newUser) {
      setUser(newUser);
      localStorage.setItem('dev_current_user_id', userId);
      toast({ title: "ðŸ”„ Switched User", description: `Now viewing as ${newUser.first_name} ${newUser.last_name} (${newUser.role})` });
    }
  };

  const signIn = async (email: string, password: string): Promise<{ error?: { message: string } }> => {
    if (!DEV_MODE) {
      return { error: { message: 'Dev mode is not enabled' } };
    }

    setLoading(true);
    try {
      let devUser = DEV_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
      
      if (!devUser) {
        let role: DevUser['role'] = 'employee';
        if (email.includes('admin') || email.includes('system')) role = 'system_admin';
        else if (email.includes('company')) role = 'company_admin';
        else if (email.includes('hr')) role = 'hr_admin';
        
        devUser = {
          id: `dev-${Date.now()}`,
          email: email,
          role: role,
          first_name: email.split('@')[0].split('.')[0] || 'Dev',
          last_name: 'User',
          department: 'Development',
          position: role === 'system_admin' ? 'System Administrator' : role === 'company_admin' ? 'Company Admin' : role === 'hr_admin' ? 'HR Admin' : 'Employee',
          status: 'active',
        };
      }
      
      setUser(devUser);
      localStorage.setItem('dev_current_user_id', devUser.id);
      toast({ title: "âœ… Signed In", description: `Welcome ${devUser.first_name} ${devUser.last_name} (${devUser.role})` });
      return {};
    } catch (error: any) {
      return { error: { message: error.message || 'Sign in failed' } };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setUser(null);
    localStorage.removeItem('dev_current_user_id');
    toast({ title: "ðŸ‘‹ Signed Out", description: "You have been signed out" });
  };

  const refreshUser = async () => {
    // No-op in dev mode
  };

  const value: DevAuthContextType = {
    user,
    profile: user,
    userRole: user ? { role: user.role } : null,
    loading,
    signIn,
    signOut,
    refreshUser,
    switchDevUser,
    availableDevUsers: DEV_USERS,
  };

  return <DevAuthContext.Provider value={value}>{children}</DevAuthContext.Provider>;
};

export const useDevAuth = () => {
  const context = useContext(DevAuthContext);
  if (context === undefined) {
    throw new Error('useDevAuth must be used within a DevAuthProvider');
  }
  return context;
};

export const useSimpleAuth = useDevAuth;