
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCompanyData } from "@/hooks/useCompanyData";
import { AppUser } from "@/types/user";

export const useHRAppState = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [peopleSubTab, setPeopleSubTab] = useState("overview");
  const [companySettingsSubTab, setCompanySettingsSubTab] = useState("company-info");
  const [leaveSubTab, setLeaveSubTab] = useState("dashboard");
  const [attendanceSubTab, setAttendanceSubTab] = useState("dashboard");
  const [payrollSubTab, setPayrollSubTab] = useState("dashboard");
  
  const { profile, userRole } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();
  const { currentCompany, userCompanies } = useCompanyData();

  const user: AppUser = {
    id: profile?.id || "",
    name: `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() || "User",
    email: profile?.email || "",
    role: userRole?.role || "employee",
    avatar: profile?.avatar_url || "",
    department: profile?.department || "General",
    position: profile?.position || "Employee",
    status: profile?.status || "active",
    lastLogin: "Recently"
  };
  
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin';

  const handleAddEmployee = () => {
    setPeopleSubTab("onboarding");
    setActiveTab("people");
    toast({
      title: "Add Employee",
      description: "Redirected to People Management to add a new employee.",
    });
  };

  const handleQuickLeave = () => {
    setLeaveSubTab("dashboard");
    setActiveTab("leave");
    toast({
      title: t('nav.leave'),
      description: "Redirected to Leave Management to submit a request.",
    });
  };

  const handleClockIn = () => {
    setActiveTab("attendance");
    setAttendanceSubTab("dashboard");
    toast({
      title: t('nav.attendance'),
      description: "Redirected to Attendance Management for clock in/out.",
    });
  };

  const handleQuickPayroll = () => {
    setActiveTab("payroll");
    setPayrollSubTab("dashboard");
    toast({
      title: t('nav.payroll'),
      description: "Redirected to Payroll Management.",
    });
  };

  const getCurrentUserRole = () => {
    if (!currentCompany) return undefined;
    const userCompany = userCompanies.find(uc => uc.company_id === currentCompany.id);
    return userCompany?.role;
  };

  return {
    activeTab, setActiveTab,
    peopleSubTab, setPeopleSubTab,
    companySettingsSubTab, setCompanySettingsSubTab,
    leaveSubTab, setLeaveSubTab,
    attendanceSubTab, setAttendanceSubTab,
    payrollSubTab, setPayrollSubTab,
    user,
    isAdmin,
    getCurrentUserRole,
    handleAddEmployee,
    handleQuickLeave,
    handleClockIn,
    handleQuickPayroll,
  };
};
