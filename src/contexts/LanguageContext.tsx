
import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'ms' | 'zh';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  en: {
    // Header
    'portal.title': 'JOY HR Portal',
    'company.admin': 'Company Admin',
    'hr.admin': 'HR Admin',
    'employee': 'Employee',
    
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.people': 'People Management',
    'nav.payroll': 'Payroll Management',
    'nav.attendance': 'Attendance Management',
    'nav.leave': 'Leave Management',
    'nav.users': 'User Management',
    'nav.company-settings': 'Company Settings',
    'nav.settings': 'Settings',
    
    // Company Settings Submenu
    'nav.company-info': 'Company Information',
    'nav.departments': 'Departments',
    'nav.employee-types': 'Employee Types',
    'nav.grade-levels': 'Grade Levels',
    'nav.working-hours': 'Working Hours',
    'nav.leave-types': 'Leave Types',
    'nav.policies': 'Policies',
    'nav.system-settings': 'System Settings',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.welcome': 'Welcome back',
    'dashboard.pending.leaves': 'Pending Leaves',
    'dashboard.approved.leaves': 'Approved Leaves',
    'dashboard.team.members': 'Team Members',
    'dashboard.leave.balance': 'Leave Balance',
    'dashboard.recent.activity': 'Recent Activity',
    'dashboard.latest.updates': 'Latest updates from your team',
    'dashboard.leave.approved': 'Leave request approved',
    'dashboard.new.request': 'New leave request',
    'dashboard.leave.declined': 'Leave request declined',
    'dashboard.from.last.week': 'from last week',
    'dashboard.this.month': 'This month',
    'dashboard.active.employees': 'Active employees',
    'dashboard.days.remaining': 'Days remaining',
    'dashboard.hours.ago': 'hours ago',
    'dashboard.day.ago': 'day ago',
    
    // Settings
    'settings.title': 'Settings',
    'settings.description': 'Manage your account and preferences',
    'settings.profile': 'Profile Settings',
    'settings.profile.description': 'Update your personal information',
    'settings.coming.soon': 'Profile settings coming soon...',
    
    // Employee Onboarding
    'onboarding.personal.info': 'Personal Information',
    'onboarding.employment.details': 'Employment Details',
    'onboarding.contact.emergency': 'Contact & Emergency',
    'onboarding.banking.salary': 'Banking & Salary',
    'onboarding.statutory': 'Statutory Requirements',
    'onboarding.documents': 'Documents',
    'onboarding.review.submit': 'Review & Submit',
    
    // Common
    'language': 'Language',
    'help': 'Help',
    'notifications': 'Notifications',
    'theme': 'Theme',
    'light': 'Light',
    'dark': 'Dark',
    'system': 'System',
  },
  ms: {
    // Header
    'portal.title': 'Portal HR JOY',
    'company.admin': 'Pentadbir Syarikat',
    'hr.admin': 'Pentadbir HR',
    'employee': 'Pekerja',
    
    // Navigation
    'nav.dashboard': 'Papan Pemuka',
    'nav.people': 'Pengurusan Pekerja',
    'nav.payroll': 'Pengurusan Gaji',
    'nav.attendance': 'Pengurusan Kehadiran',
    'nav.leave': 'Pengurusan Cuti',
    'nav.users': 'Pengurusan Pengguna',
    'nav.company-settings': 'Tetapan Syarikat',
    'nav.settings': 'Tetapan',
    
    // Company Settings Submenu
    'nav.company-info': 'Maklumat Syarikat',
    'nav.departments': 'Jabatan',
    'nav.employee-types': 'Jenis Pekerja',
    'nav.grade-levels': 'Tahap Gred',
    'nav.working-hours': 'Waktu Bekerja',
    'nav.leave-types': 'Jenis Cuti',
    'nav.policies': 'Polisi',
    'nav.system-settings': 'Tetapan Sistem',
    
    // Dashboard
    'dashboard.title': 'Papan Pemuka',
    'dashboard.welcome': 'Selamat kembali',
    'dashboard.pending.leaves': 'Cuti Menunggu',
    'dashboard.approved.leaves': 'Cuti Diluluskan',
    'dashboard.team.members': 'Ahli Pasukan',
    'dashboard.leave.balance': 'Baki Cuti',
    'dashboard.recent.activity': 'Aktiviti Terkini',
    'dashboard.latest.updates': 'Kemas kini terkini dari pasukan anda',
    'dashboard.leave.approved': 'Permohonan cuti diluluskan',
    'dashboard.new.request': 'Permohonan cuti baharu',
    'dashboard.leave.declined': 'Permohonan cuti ditolak',
    'dashboard.from.last.week': 'dari minggu lepas',
    'dashboard.this.month': 'Bulan ini',
    'dashboard.active.employees': 'Pekerja aktif',
    'dashboard.days.remaining': 'Hari berbaki',
    'dashboard.hours.ago': 'jam yang lalu',
    'dashboard.day.ago': 'hari yang lalu',
    
    // Settings
    'settings.title': 'Tetapan',
    'settings.description': 'Urus akaun dan keutamaan anda',
    'settings.profile': 'Tetapan Profil',
    'settings.profile.description': 'Kemas kini maklumat peribadi anda',
    'settings.coming.soon': 'Tetapan profil akan datang...',
    
    // Employee Onboarding
    'onboarding.personal.info': 'Maklumat Peribadi',
    'onboarding.employment.details': 'Butiran Pekerjaan',
    'onboarding.contact.emergency': 'Hubungan & Kecemasan',
    'onboarding.banking.salary': 'Perbankan & Gaji',
    'onboarding.statutory': 'Keperluan Berkanun',
    'onboarding.documents': 'Dokumen',
    'onboarding.review.submit': 'Semak & Hantar',
    
    // Common
    'language': 'Bahasa',
    'help': 'Bantuan',
    'notifications': 'Pemberitahuan',
    'theme': 'Tema',
    'light': 'Terang',
    'dark': 'Gelap',
    'system': 'Sistem',
  },
  zh: {
    // Header
    'portal.title': 'JOY人力资源门户',
    'company.admin': '公司管理员',
    'hr.admin': '人力资源管理员',
    'employee': '员工',
    
    // Navigation
    'nav.dashboard': '仪表板',
    'nav.people': '人员管理',
    'nav.payroll': '薪资管理',
    'nav.attendance': '考勤管理',
    'nav.leave': '请假管理',
    'nav.users': '用户管理',
    'nav.company-settings': '公司设置',
    'nav.settings': '设置',
    
    // Company Settings Submenu
    'nav.company-info': '公司信息',
    'nav.departments': '部门',
    'nav.employee-types': '员工类型',
    'nav.grade-levels': '等级级别',
    'nav.working-hours': '工作时间',
    'nav.leave-types': '请假类型',
    'nav.policies': '政策',
    'nav.system-settings': '系统设置',
    
    // Dashboard
    'dashboard.title': '仪表板',
    'dashboard.welcome': '欢迎回来',
    'dashboard.pending.leaves': '待批准假期',
    'dashboard.approved.leaves': '已批准假期',
    'dashboard.team.members': '团队成员',
    'dashboard.leave.balance': '假期余额',
    'dashboard.recent.activity': '最近活动',
    'dashboard.latest.updates': '来自您团队的最新更新',
    'dashboard.leave.approved': '假期申请已批准',
    'dashboard.new.request': '新的假期申请',
    'dashboard.leave.declined': '假期申请被拒绝',
    'dashboard.from.last.week': '比上周',
    'dashboard.this.month': '本月',
    'dashboard.active.employees': '活跃员工',
    'dashboard.days.remaining': '剩余天数',
    'dashboard.hours.ago': '小时前',
    'dashboard.day.ago': '天前',
    
    // Settings
    'settings.title': '设置',
    'settings.description': '管理您的账户和偏好',
    'settings.profile': '个人资料设置',
    'settings.profile.description': '更新您的个人信息',
    'settings.coming.soon': '个人资料设置即将推出...',
    
    // Employee Onboarding
    'onboarding.personal.info': '个人信息',
    'onboarding.employment.details': '雇佣详情',
    'onboarding.contact.emergency': '联系方式与紧急联系人',
    'onboarding.banking.salary': '银行与薪资',
    'onboarding.statutory': '法定要求',
    'onboarding.documents': '文件',
    'onboarding.review.submit': '审核与提交',
    
    // Common
    'language': '语言',
    'help': '帮助',
    'notifications': '通知',
    'theme': '主题',
    'light': '浅色',
    'dark': '深色',
    'system': '系统',
  },
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider = ({ children }: LanguageProviderProps) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
