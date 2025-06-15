import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Users,
  Shield,
  Activity,
  AlertTriangle,
  Database,
  Settings,
  BarChart3,
  Clock,
  UserPlus,
  Eye,
  TrendingUp,
  Zap,
  KeyRound,
  Loader2
} from "lucide-react";
import { Company } from "@/types/company";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
  companyId: string | null;
}

interface AdminDashboardProps {
  user: User;
  companies: Company[];
  selectedCompany: Company | null;
  onSelectCompany: (company: Company) => void;
}

export const AdminDashboard = ({ user, companies, selectedCompany, onSelectCompany }: AdminDashboardProps) => {
  const { toast } = useToast();
  const [mapboxToken, setMapboxToken] = useState("");
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState("");
  const [isFetchingKeys, setIsFetchingKeys] = useState(true);
  const [isSavingKeys, setIsSavingKeys] = useState(false);
  
  // Mock data for admin dashboard
  const systemStats = {
    totalUsers: 42,
    activeUsers: 38,
    adminUsers: 4,
    pendingInvites: 3,
    systemHealth: "Good",
    lastBackup: "2 hours ago",
    activeSessionsToday: 156,
    failedLogins: 2
  };

  const recentActivity = [
    { action: "New user registered", user: "jane.doe@company.com", time: "5 minutes ago", type: "success" },
    { action: "Password reset requested", user: "john.smith@company.com", time: "1 hour ago", type: "info" },
    { action: "Role changed to HR Admin", user: "sarah.wilson@company.com", time: "2 hours ago", type: "warning" },
    { action: "User account deactivated", user: "mike.jones@company.com", time: "3 hours ago", type: "error" }
  ];

  useEffect(() => {
    const fetchKeys = async () => {
      if (!selectedCompany) {
        setMapboxToken("");
        setGoogleMapsApiKey("");
        setIsFetchingKeys(false);
        return;
      }
      if (selectedCompany.id === 'mock-company-id') {
        setIsFetchingKeys(false);
        return;
      }
      setIsFetchingKeys(true);
      try {
        const { data, error } = await supabase
          .from("companies")
          .select("settings")
          .eq("id", selectedCompany.id)
          .single();
        
        if (error && !error.message.includes('multiple (or no) rows returned')) {
          throw error;
        }

        if (data?.settings && typeof data.settings === 'object' && data.settings !== null) {
          const settings = data.settings as { mapbox_public_token?: string, google_maps_api_key?: string };
          setMapboxToken(settings.mapbox_public_token || "");
          setGoogleMapsApiKey(settings.google_maps_api_key || "");
        } else {
          setMapboxToken("");
          setGoogleMapsApiKey("");
        }
      } catch (error) {
        toast({
          title: "Error fetching API keys",
          description: (error as Error).message,
          variant: "destructive",
        });
      } finally {
        setIsFetchingKeys(false);
      }
    };

    fetchKeys();
  }, [selectedCompany, toast]);

  const handleSaveApiKeys = async () => {
    if (!selectedCompany || selectedCompany.id === 'mock-company-id') {
      toast({
        title: "Cannot Save Keys",
        description: "No valid company selected.",
        variant: "destructive"
      });
      return;
    }

    setIsSavingKeys(true);
    try {
      // First, fetch current settings to not overwrite them
      const { data: companyData, error: fetchError } = await supabase
        .from("companies")
        .select("settings")
        .eq("id", selectedCompany.id)
        .single();
      
      if (fetchError && !fetchError.message.includes('multiple (or no) rows returned')) {
          throw fetchError;
      }

      const currentSettings = (companyData?.settings && typeof companyData.settings === 'object' && companyData.settings !== null && !Array.isArray(companyData.settings)) ? companyData.settings : {};
      
      const newSettings = {
        ...currentSettings,
        mapbox_public_token: mapboxToken,
        google_maps_api_key: googleMapsApiKey,
      };
      
      const { error: updateError } = await supabase
        .from("companies")
        .update({ settings: newSettings })
        .eq("id", selectedCompany.id);

      if (updateError) throw updateError;
      
      toast({
        title: "API Keys Saved",
        description: `API keys have been updated successfully for ${selectedCompany.name}.`,
      });

    } catch (error) {
      toast({
        title: "Error Saving Keys",
        description: (error as Error).message,
        variant: "destructive",
      });
    } finally {
      setIsSavingKeys(false);
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            Administration Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2 text-lg">
            System overview and management controls
          </p>
        </div>
        <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
          <Activity className="w-4 h-4 mr-2" />
          System Healthy
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200/50 dark:border-blue-800/30 hover:shadow-xl transition-all duration-300 transform hover:scale-105 group">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:rotate-3">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Users</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
                  {systemStats.totalUsers}
                </p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="w-3 h-3 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">+12% this month</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50 dark:border-green-800/30 hover:shadow-xl transition-all duration-300 transform hover:scale-105 group">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:rotate-3">
                <Activity className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Users</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300">
                  {systemStats.activeUsers}
                </p>
                <div className="flex items-center mt-1">
                  <Zap className="w-3 h-3 text-green-500 mr-1" />
                  <span className="text-xs text-green-600">90% online</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200/50 dark:border-purple-800/30 hover:shadow-xl transition-all duration-300 transform hover:scale-105 group">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:rotate-3">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Admin Users</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                  {systemStats.adminUsers}
                </p>
                <div className="flex items-center mt-1">
                  <Shield className="w-3 h-3 text-purple-500 mr-1" />
                  <span className="text-xs text-purple-600">All verified</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 border-orange-200/50 dark:border-orange-800/30 hover:shadow-xl transition-all duration-300 transform hover:scale-105 group">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:rotate-3">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Sessions</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-300">
                  {systemStats.activeSessionsToday}
                </p>
                <div className="flex items-center mt-1">
                  <TrendingUp className="w-3 h-3 text-orange-500 mr-1" />
                  <span className="text-xs text-orange-600">Peak: 203</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* System Status */}
        <Card className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <span>System Status</span>
            </CardTitle>
            <CardDescription>Current system health and metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {[
                { label: "System Health", value: systemStats.systemHealth, color: "green" },
                { label: "Last Backup", value: systemStats.lastBackup, color: "blue" },
                { label: "Failed Logins (24h)", value: systemStats.failedLogins.toString(), color: "red" },
                { label: "Pending Invites", value: systemStats.pendingInvites.toString(), color: "yellow" }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{item.label}</span>
                  <Badge className={`bg-gradient-to-r ${
                    item.color === 'green' ? 'from-green-500 to-emerald-500' :
                    item.color === 'blue' ? 'from-blue-500 to-cyan-500' :
                    item.color === 'red' ? 'from-red-500 to-pink-500' :
                    'from-yellow-500 to-orange-500'
                  } text-white`}>
                    {item.value}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-2">
              <div className="p-2 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span>Recent Activity</span>
            </CardTitle>
            <CardDescription>Latest user and system events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start space-x-4 p-3 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl hover:shadow-md transition-all duration-300">
                  <div className={`w-3 h-3 ${getActivityColor(activity.type)} rounded-full mt-2 flex-shrink-0 animate-pulse`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{activity.action}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{activity.user}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span>Quick Actions</span>
          </CardTitle>
          <CardDescription>Common administrative tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: UserPlus, label: "Add New User", color: "from-blue-500 to-cyan-500" },
              { icon: Eye, label: "View User Activity", color: "from-green-500 to-emerald-500" },
              { icon: Database, label: "System Backup", color: "from-purple-500 to-pink-500" },
              { icon: BarChart3, label: "Generate Report", color: "from-orange-500 to-red-500" }
            ].map((action, index) => (
              <Button
                key={index}
                className={`h-auto p-6 flex-col space-y-3 bg-gradient-to-r ${action.color} text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 group relative overflow-hidden`}
              >
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <action.icon className="w-8 h-8 relative z-10" />
                <span className="text-sm font-semibold relative z-10">{action.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* API Key Management */}
      <Card className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-to-r from-slate-500 to-gray-500 rounded-lg">
              <KeyRound className="w-5 h-5 text-white" />
            </div>
            <span>API Key Management</span>
          </CardTitle>
          <CardDescription>Manage third-party service API keys for your company.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {companies && companies.length > 1 && (
            <div className="space-y-2">
              <Label>Select Company</Label>
              <RadioGroup
                value={selectedCompany?.id || ""}
                onValueChange={(companyId) => {
                  const company = companies.find(c => c.id === companyId);
                  if (company) {
                    onSelectCompany(company);
                  }
                }}
                className="flex flex-wrap items-center gap-x-6 gap-y-2"
              >
                {companies.map(company => (
                  <div key={company.id} className="flex items-center space-x-2">
                    <RadioGroupItem value={company.id} id={`company-${company.id}`} />
                    <Label htmlFor={`company-${company.id}`} className="font-normal cursor-pointer">{company.name}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="mapboxToken">Mapbox Public Token</Label>
            {isFetchingKeys ? (
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading keys...</span>
              </div>
            ) : (
              <Input
                id="mapboxToken"
                placeholder="pk.ey..."
                value={mapboxToken}
                onChange={(e) => setMapboxToken(e.target.value)}
                type="password"
                disabled={!selectedCompany}
              />
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Used for legacy map features. Get your token from <a href="https://account.mapbox.com/access-tokens" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">mapbox.com</a>.
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="googleMapsApiKey">Google Maps API Key</Label>
            {isFetchingKeys ? (
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading keys...</span>
              </div>
            ) : (
              <Input
                id="googleMapsApiKey"
                placeholder="AIza..."
                value={googleMapsApiKey}
                onChange={(e) => setGoogleMapsApiKey(e.target.value)}
                type="password"
                disabled={!selectedCompany}
              />
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Used for Geofencing. Enable "Maps JavaScript API" & "Geocoding API" on <a href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">Google Cloud</a>.
            </p>
          </div>

          <Button onClick={handleSaveApiKeys} disabled={isSavingKeys || isFetchingKeys || !selectedCompany}>
            {isSavingKeys ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {isSavingKeys ? 'Saving...' : 'Save API Keys'}
          </Button>
        </CardContent>
      </Card>

      {/* Alerts */}
      <Card className="bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border-gray-200/50 dark:border-gray-700/50 hover:shadow-2xl transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <span>System Alerts</span>
          </CardTitle>
          <CardDescription>Items requiring attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20 rounded-2xl border border-yellow-200/50 dark:border-yellow-800/30">
              <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">3 users have pending email verifications</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Action may be required for account activation</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 rounded-2xl border border-blue-200/50 dark:border-blue-800/30">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">System maintenance scheduled for this weekend</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">Users will be notified 24 hours in advance</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
