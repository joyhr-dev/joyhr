import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSimpleAuth } from '@/contexts/SimpleAuthContext';
import { useSimpleCompany } from '@/contexts/SimpleCompanyContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Building2, User, LogOut, Users, Calendar, FileText, Settings } from 'lucide-react';

export default function SimpleHRApp() {
  const { user, signOut, loading: authLoading } = useSimpleAuth();
  const { companies, currentCompany, switchCompany, isLoading: companyLoading } = useSimpleCompany();
  const navigate = useNavigate();

  if (authLoading || companyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>Please sign in to access this page</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const handleCompanyChange = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    if (company) {
      switchCompany(company);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'system_admin': return 'bg-red-100 text-red-800';
      case 'company_admin': return 'bg-blue-100 text-blue-800';
      case 'hr_admin': return 'bg-green-100 text-green-800';
      case 'employee': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Building2 className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Joy HR System</h1>
                <p className="text-sm text-gray-500">Simplified HR Management</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.email}</p>
                <Badge className={getRoleColor(user.role)}>
                  {user.role.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              <Button variant="outline" size="sm" onClick={signOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                User Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-sm">{user.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Role</label>
                <Badge className={getRoleColor(user.role)}>
                  {user.role.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              {user.companyName && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Company</label>
                  <p className="text-sm">{user.companyName}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Company Selector Card */}
          <Card>
            <CardHeader>
              <CardTitle>Company Access</CardTitle>
              <CardDescription>
                {user.role === 'system_admin' 
                  ? 'Select a company to manage' 
                  : 'Your assigned company'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user.role === 'system_admin' ? (
                <div className="space-y-3">
                  <Select 
                    value={currentCompany?.id || ''} 
                    onValueChange={handleCompanyChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((company) => (
                        <SelectItem key={company.id} value={company.id}>
                          {company.name} ({company.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  {currentCompany && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-900">
                        Current: {currentCompany.name}
                      </p>
                      <p className="text-xs text-blue-700">
                        Code: {currentCompany.code}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm font-medium text-green-900">
                    {currentCompany?.name || 'No company assigned'}
                  </p>
                  {currentCompany && (
                    <p className="text-xs text-green-700">
                      Code: {currentCompany.code}
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* System Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>System Status</CardTitle>
              <CardDescription>Current system information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Authentication</span>
                <Badge className="bg-green-100 text-green-800">Active</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Company Access</span>
                <Badge className="bg-green-100 text-green-800">
                  {companies.length} Available
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Database</span>
                <Badge className="bg-green-100 text-green-800">Connected</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main HR App Access */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Access HR System</CardTitle>
              <CardDescription>
                Go to the main HR dashboard with all features and modules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <Button 
                  size="lg"
                  className="h-16 px-8 text-lg"
                  onClick={() => navigate('/app')}
                >
                  <Building2 className="h-6 w-6 mr-3" />
                  Go to HR Dashboard
                </Button>
                <p className="text-sm text-gray-500 mt-2">
                  Access all HR features in one place
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* HR Modules */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Access</CardTitle>
              <CardDescription>
                Quick access to specific HR modules (all go to main dashboard)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button 
                  variant="outline" 
                  className="h-24 flex flex-col"
                  onClick={() => navigate('/app')}
                >
                  <Users className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">People Management</span>
                  <span className="text-xs text-gray-500">Manage employees</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-24 flex flex-col"
                  onClick={() => navigate('/app')}
                >
                  <Calendar className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">Leave Management</span>
                  <span className="text-xs text-gray-500">Handle leave requests</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-24 flex flex-col"
                  onClick={() => navigate('/app')}
                >
                  <FileText className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">Attendance</span>
                  <span className="text-xs text-gray-500">Track attendance</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-24 flex flex-col"
                  onClick={() => navigate('/app')}
                >
                  <Settings className="h-6 w-6 mb-2" />
                  <span className="text-sm font-medium">Settings</span>
                  <span className="text-xs text-gray-500">System configuration</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
