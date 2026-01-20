import { useState } from 'react';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { AppUser } from '@/types/user';

export const useHRAppState = () => {
  const { user: authUser, userRole } = useUnifiedAuth();
  
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [peopleSubTab, setPeopleSubTab] = useState<string | undefined>(undefined);
  const [companySettingsSubTab, setCompanySettingsSubTab] = useState<string | undefined>(undefined);
  const [leaveSubTab, setLeaveSubTab] = useState<string | undefined>(undefined);
  const [attendanceSubTab, setAttendanceSubTab] = useState<string | undefined>(undefined);
  const [payrollSubTab, setPayrollSubTab] = useState<string | undefined>(undefined);
  
  const user: AppUser = authUser ? {
    id: authUser.id || '',
    name: authUser.first_name && authUser.last_name 
      ? `${authUser.first_name} ${authUser.last_name}`
      : authUser.email?.split('@')[0] || 'User',
    email: authUser.email || '',
    role: authUser.role || 'employee',
    avatar: authUser.avatar_url || '',
    department: authUser.department || '',
    position: authUser.position || '',
    status: authUser.status || 'active',
    lastLogin: new Date().toISOString(),
  } : {
    id: '',
    name: 'Guest',
    email: '',
    role: 'employee',
    avatar: '',
    department: '',
    position: '',
    status: 'inactive',
    lastLogin: new Date().toISOString(),
  };
  
  const isAdmin = user.role === 'company_admin' || 
                  user.role === 'hr_admin' || 
                  user.role === 'system_admin';
  
  return {
    activeTab,
    setActiveTab,
    peopleSubTab,
    setPeopleSubTab,
    companySettingsSubTab,
    setCompanySettingsSubTab,
    leaveSubTab,
    setLeaveSubTab,
    attendanceSubTab,
    setAttendanceSubTab,
    payrollSubTab,
    setPayrollSubTab,
    user,
    isAdmin,
  };
};