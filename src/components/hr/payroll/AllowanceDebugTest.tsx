import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCompanyData } from '@/hooks/useCompanyData';
import { AllowanceService } from '@/services/allowance-service';
import { supabase } from '@/integrations/supabase/client';

export const AllowanceDebugTest = () => {
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const { currentCompany } = useCompanyData();

  const runDebugTest = async () => {
    setIsLoading(true);
    const info: any = {};

    try {
      // Test 1: Check if we can access the allowance_types table directly
      console.log('🧪 Test 1: Direct table access');
      const { data: directData, error: directError } = await supabase
        .from('allowance_types')
        .select('*')
        .limit(5);
      
      info.directAccess = { data: directData, error: directError };
      console.log('Direct access result:', { data: directData, error: directError });

      // Test 2: Check if we can access with company_id filter
      if (currentCompany?.id) {
        console.log('🧪 Test 2: Company-filtered access');
        const { data: companyData, error: companyError } = await supabase
          .from('allowance_types')
          .select('*')
          .eq('company_id', currentCompany.id)
          .limit(5);
        
        info.companyFiltered = { data: companyData, error: companyError };
        console.log('Company filtered result:', { data: companyData, error: companyError });
      }

      // Test 3: Check if we can insert a test record
      if (currentCompany?.id) {
        console.log('🧪 Test 3: Insert test record');
        const testRecord = {
          company_id: currentCompany.id,
          name: 'Test Allowance ' + Date.now(),
          description: 'Debug test allowance',
          is_taxable: false,
          include_in_epf: false,
          include_in_socso: false,
          include_in_eis: false,
          include_in_hrdc: false,
          is_active: true
        };

        const { data: insertData, error: insertError } = await supabase
          .from('allowance_types')
          .insert(testRecord)
          .select()
          .single();
        
        info.insertTest = { data: insertData, error: insertError };
        console.log('Insert test result:', { data: insertData, error: insertError });

        // Clean up test record
        if (insertData?.id) {
          await supabase
            .from('allowance_types')
            .delete()
            .eq('id', insertData.id);
        }
      }

      // Test 4: Check AllowanceService
      if (currentCompany?.id) {
        console.log('🧪 Test 4: AllowanceService test');
        try {
          const serviceData = await AllowanceService.getAllowanceTypes(currentCompany.id);
          info.serviceTest = { data: serviceData, error: null };
          console.log('Service test result:', serviceData);
        } catch (serviceError) {
          info.serviceTest = { data: null, error: serviceError };
          console.log('Service test error:', serviceError);
        }
      }

      // Test 5: Check RLS function
      console.log('🧪 Test 5: RLS function test');
      const { data: rlsData, error: rlsError } = await supabase
        .rpc('get_user_companies', { check_user_id: 'test' });
      
      info.rlsFunction = { data: rlsData, error: rlsError };
      console.log('RLS function result:', { data: rlsData, error: rlsError });

      // Test 6: Check if employee_allowances table exists
      console.log('🧪 Test 6: Check employee_allowances table');
      try {
        const { data: employeeAllowancesTest, error: eaError } = await supabase
          .from('employee_allowances')
          .select('*')
          .limit(1);
        
        info.employeeAllowancesTest = { 
          data: employeeAllowancesTest, 
          error: eaError,
          tableExists: !eaError || eaError.code !== 'PGRST200'
        };
        console.log('📊 Employee allowances table test:', info.employeeAllowancesTest);
      } catch (error) {
        info.employeeAllowancesTest = { 
          error: error.message,
          tableExists: false
        };
        console.log('📊 Employee allowances table test error:', info.employeeAllowancesTest);
      }

      // Test 7: Check foreign key relationships
      console.log('🧪 Test 7: Check foreign key relationships');
      try {
        // Test the join that's failing in the service
        const { data: joinTest, error: joinError } = await supabase
          .from('employee_allowances')
          .select(`
            *,
            allowance_types (
              name,
              description
            )
          `)
          .limit(1);
        
        info.foreignKeyTest = { 
          data: joinTest, 
          error: joinError,
          joinWorks: !joinError
        };
        console.log('📊 Foreign key relationship test:', info.foreignKeyTest);
      } catch (error) {
        info.foreignKeyTest = { 
          error: error.message,
          joinWorks: false
        };
        console.log('📊 Foreign key relationship test error:', info.foreignKeyTest);
      }

    } catch (error) {
      console.error('Debug test error:', error);
      info.generalError = error;
    } finally {
      setIsLoading(false);
      setDebugInfo(info);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Allowance Debug Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-2">
            Current Company: {currentCompany?.id ? `${currentCompany.name} (${currentCompany.id})` : 'None'}
          </p>
          <Button onClick={runDebugTest} disabled={isLoading}>
            {isLoading ? 'Running Tests...' : 'Run Debug Tests'}
          </Button>
        </div>

        {Object.keys(debugInfo).length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium">Debug Results:</h3>
            {Object.entries(debugInfo).map(([key, value]) => (
              <div key={key} className="p-3 bg-gray-50 rounded">
                <h4 className="font-medium text-sm">{key}:</h4>
                <pre className="text-xs mt-1 overflow-auto">
                  {JSON.stringify(value, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
