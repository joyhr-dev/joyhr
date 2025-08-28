import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Database, Wifi, WifiOff, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export const DatabaseConnectionTest: React.FC = () => {
  const [isTesting, setIsTesting] = useState(false);
  const [testResults, setTestResults] = useState<any>(null);
  const { toast } = useToast();

  const runConnectionTest = async () => {
    setIsTesting(true);
    setTestResults(null);
    
    const results = {
      auth: { success: false, error: null, user: null },
      database: { success: false, error: null, data: null },
      employees: { success: false, error: null, count: 0 },
      companies: { success: false, error: null, count: 0 }
    };

    try {
      console.log('🧪 Starting database connection test...');
      
      // Test 1: Authentication
      console.log('📊 Test 1: Authentication');
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      results.auth.success = !authError && !!user;
      results.auth.error = authError;
      results.auth.user = user;
      
      if (results.auth.success) {
        console.log('✅ Authentication successful:', user?.id);
      } else {
        console.error('❌ Authentication failed:', authError);
      }
      
      // Test 2: Basic database connection
      console.log('📊 Test 2: Database connection');
      const { data: dbData, error: dbError } = await supabase
        .from('employees')
        .select('count')
        .limit(1);
      
      results.database.success = !dbError;
      results.database.error = dbError;
      results.database.data = dbData;
      
      if (results.database.success) {
        console.log('✅ Database connection successful');
      } else {
        console.error('❌ Database connection failed:', dbError);
      }
      
      // Test 3: Employees table access
      console.log('📊 Test 3: Employees table access');
      const { data: employeesData, error: employeesError } = await supabase
        .from('employees')
        .select('id, full_name')
        .limit(5);
      
      results.employees.success = !employeesError;
      results.employees.error = employeesError;
      results.employees.count = employeesData?.length || 0;
      
      if (results.employees.success) {
        console.log('✅ Employees table access successful:', results.employees.count, 'employees found');
      } else {
        console.error('❌ Employees table access failed:', employeesError);
      }
      
      // Test 4: Companies table access
      console.log('📊 Test 4: Companies table access');
      const { data: companiesData, error: companiesError } = await supabase
        .from('companies')
        .select('id, name')
        .limit(5);
      
      results.companies.success = !companiesError;
      results.companies.error = companiesError;
      results.companies.count = companiesData?.length || 0;
      
      if (results.companies.success) {
        console.log('✅ Companies table access successful:', results.companies.count, 'companies found');
      } else {
        console.error('❌ Companies table access failed:', companiesError);
      }
      
      setTestResults(results);
      
      const allTestsPassed = results.auth.success && results.database.success && 
                           results.employees.success && results.companies.success;
      
      if (allTestsPassed) {
        toast({
          title: "Database Connection Test Passed",
          description: "All database connections are working correctly.",
        });
      } else {
        toast({
          title: "Database Connection Test Failed",
          description: "Some database connections failed. Check the results below.",
          variant: "destructive",
        });
      }
      
    } catch (error) {
      console.error('❌ Connection test failed:', error);
      toast({
        title: "Connection Test Error",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Database Connection Test
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={runConnectionTest} 
          disabled={isTesting}
          className="w-full"
        >
          {isTesting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Testing Connection...
            </>
          ) : (
            <>
              <Wifi className="h-4 w-4 mr-2" />
              Test Database Connection
            </>
          )}
        </Button>

        {testResults && (
          <div className="space-y-4">
            <h4 className="font-semibold">Test Results:</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {testResults.auth.success ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-medium">Authentication</span>
                  <Badge variant={testResults.auth.success ? "default" : "destructive"}>
                    {testResults.auth.success ? "PASS" : "FAIL"}
                  </Badge>
                </div>
                {testResults.auth.error && (
                  <p className="text-xs text-red-600">{testResults.auth.error.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {testResults.database.success ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-medium">Database Connection</span>
                  <Badge variant={testResults.database.success ? "default" : "destructive"}>
                    {testResults.database.success ? "PASS" : "FAIL"}
                  </Badge>
                </div>
                {testResults.database.error && (
                  <p className="text-xs text-red-600">{testResults.database.error.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {testResults.employees.success ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-medium">Employees Table</span>
                  <Badge variant={testResults.employees.success ? "default" : "destructive"}>
                    {testResults.employees.success ? "PASS" : "FAIL"}
                  </Badge>
                </div>
                {testResults.employees.success && (
                  <p className="text-xs text-green-600">{testResults.employees.count} employees found</p>
                )}
                {testResults.employees.error && (
                  <p className="text-xs text-red-600">{testResults.employees.error.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  {testResults.companies.success ? (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600" />
                  )}
                  <span className="font-medium">Companies Table</span>
                  <Badge variant={testResults.companies.success ? "default" : "destructive"}>
                    {testResults.companies.success ? "PASS" : "FAIL"}
                  </Badge>
                </div>
                {testResults.companies.success && (
                  <p className="text-xs text-green-600">{testResults.companies.count} companies found</p>
                )}
                {testResults.companies.error && (
                  <p className="text-xs text-red-600">{testResults.companies.error.message}</p>
                )}
              </div>
            </div>

            {testResults.auth.user && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <h5 className="font-medium text-blue-700 mb-1">Current User:</h5>
                <p className="text-sm text-blue-600">ID: {testResults.auth.user.id}</p>
                <p className="text-sm text-blue-600">Email: {testResults.auth.user.email}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}; 