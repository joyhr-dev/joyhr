
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Globe,
  Save,
  Camera,
  LayoutDashboard,
  ArrowLeft
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/hooks/use-toast";
import { AdminDashboard } from "./AdminDashboard";
import { RoleManagement } from "./RoleManagement";
import { useNavigate } from "react-router-dom";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string;
  department: string;
  position: string;
  companyId: string | null;
}

interface SettingsProps {
  user: User;
}

export const Settings = ({ user }: SettingsProps) => {
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // Check if user is admin
  const isAdmin = user.role === 'company_admin' || user.role === 'hr_admin' || user.role === 'system_admin';
  
  const [profileData, setProfileData] = useState({
    name: user.name,
    email: user.email,
    phone: '+60123456789',
    emergencyContact: 'John Doe (+60987654321)',
    address: '123 Main Street, Kuala Lumpur'
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    leaveReminders: true,
    payrollAlerts: false,
    systemUpdates: true
  });

  const handleProfileSave = () => {
    toast({
      title: "Profile Updated",
      description: "Your profile settings have been saved successfully.",
    });
  };

  const handleNotificationSave = () => {
    toast({
      title: "Notification Settings Updated",
      description: "Your notification preferences have been saved.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-gray-600 to-gray-800 dark:from-gray-800 dark:to-gray-900 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">{t('settings.title')}</h2>
            <p className="text-gray-200">{t('settings.description')}</p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => navigate('/app')}
            className="bg-white/10 border-white/20 text-white hover:bg-white/20"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to App
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className={`grid w-full ${user.role === 'system_admin' ? 'grid-cols-6' : isAdmin ? 'grid-cols-5' : 'grid-cols-4'}`}>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="admin-dashboard" className="flex items-center space-x-2">
              <LayoutDashboard className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </TabsTrigger>
          )}
          {user.role === 'system_admin' && (
            <TabsTrigger value="role-management" className="flex items-center space-x-2">
              <Shield className="w-4 h-4" />
              <span>Role Management</span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          {/* Profile Settings */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>{t('settings.profile')}</span>
              </CardTitle>
              <CardDescription>{t('settings.profile.description')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    {user.avatar ? (
                      <img src={user.avatar} alt="Profile" className="w-20 h-20 rounded-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-gray-500" />
                    )}
                  </div>
                  <Button size="icon" variant="outline" className="absolute -bottom-1 -right-1 h-7 w-7">
                    <Camera className="w-3 h-3" />
                  </Button>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{user.name}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{user.position}</p>
                  <Badge className="mt-1" variant="secondary">{user.department}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={profileData.name}
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={profileData.phone}
                    onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergency">Emergency Contact</Label>
                  <Input
                    id="emergency"
                    value={profileData.emergencyContact}
                    onChange={(e) => setProfileData({...profileData, emergencyContact: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={profileData.address}
                  onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                />
              </div>

              <Button onClick={handleProfileSave} className="w-full md:w-auto">
                <Save className="w-4 h-4 mr-2" />
                Save Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          {/* Appearance Settings */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Palette className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <span>Appearance & Language</span>
              </CardTitle>
              <CardDescription>Customize your interface preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">{t('theme')}</Label>
                  <div className="flex space-x-2">
                    <Button
                      variant={theme === 'light' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('light')}
                    >
                      {t('light')}
                    </Button>
                    <Button
                      variant={theme === 'dark' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('dark')}
                    >
                      {t('dark')}
                    </Button>
                    <Button
                      variant={theme === 'system' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('system')}
                    >
                      {t('system')}
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium flex items-center">
                    <Globe className="w-4 h-4 mr-2" />
                    {t('language')}
                  </Label>
                  <div className="flex space-x-2">
                    <Button
                      variant={language === 'en' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setLanguage('en')}
                    >
                      English
                    </Button>
                    <Button
                      variant={language === 'ms' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setLanguage('ms')}
                    >
                      Bahasa
                    </Button>
                    <Button
                      variant={language === 'zh' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setLanguage('zh')}
                    >
                      中文
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          {/* Notification Settings */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-green-600 dark:text-green-400" />
                <span>Notification Preferences</span>
              </CardTitle>
              <CardDescription>Choose what notifications you want to receive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email-notifications" className="text-sm font-medium">
                      Email Notifications
                    </Label>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Receive notifications via email
                    </p>
                  </div>
                  <Switch
                    id="email-notifications"
                    checked={notificationSettings.emailNotifications}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({...notificationSettings, emailNotifications: checked})
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="push-notifications" className="text-sm font-medium">
                      Push Notifications
                    </Label>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Receive browser push notifications
                    </p>
                  </div>
                  <Switch
                    id="push-notifications"
                    checked={notificationSettings.pushNotifications}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({...notificationSettings, pushNotifications: checked})
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="leave-reminders" className="text-sm font-medium">
                      Leave Reminders
                    </Label>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Reminders for leave applications and approvals
                    </p>
                  </div>
                  <Switch
                    id="leave-reminders"
                    checked={notificationSettings.leaveReminders}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({...notificationSettings, leaveReminders: checked})
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="payroll-alerts" className="text-sm font-medium">
                      Payroll Alerts
                    </Label>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Notifications about salary processing
                    </p>
                  </div>
                  <Switch
                    id="payroll-alerts"
                    checked={notificationSettings.payrollAlerts}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({...notificationSettings, payrollAlerts: checked})
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="system-updates" className="text-sm font-medium">
                      System Updates
                    </Label>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Important system announcements and updates
                    </p>
                  </div>
                  <Switch
                    id="system-updates"
                    checked={notificationSettings.systemUpdates}
                    onCheckedChange={(checked) => 
                      setNotificationSettings({...notificationSettings, systemUpdates: checked})
                    }
                  />
                </div>
              </div>

              <Button onClick={handleNotificationSave} className="w-full md:w-auto">
                <Save className="w-4 h-4 mr-2" />
                Save Preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          {/* Security Settings */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-red-600 dark:text-red-400" />
                <span>Security</span>
              </CardTitle>
              <CardDescription>Manage your account security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Change Password</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Update your password regularly for better security
                  </p>
                </div>
                <Button variant="outline">Change</Button>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-gray-100">Two-Factor Authentication</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Add an extra layer of security to your account
                  </p>
                </div>
                <Button variant="outline">Enable</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="admin-dashboard" className="space-y-6">
            {/* Admin Dashboard */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <LayoutDashboard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span>Admin Dashboard</span>
                </CardTitle>
                <CardDescription>System administration and management tools</CardDescription>
              </CardHeader>
              <CardContent>
                <AdminDashboard 
                  user={user} 
                  companies={[]} 
                  selectedCompany={null} 
                  onSelectCompany={() => {}} 
                />
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {user.role === 'system_admin' && (
          <TabsContent value="role-management" className="space-y-6">
            {/* Role Management */}
            <RoleManagement user={user} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};
