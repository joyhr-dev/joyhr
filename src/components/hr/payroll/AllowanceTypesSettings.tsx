import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AllowanceTypesManager } from '@/components/hr/admin/AllowanceTypesManager';

export const AllowanceTypesSettings = () => {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">Allowance Types Management</h2>
        <p className="text-purple-100">Configure company-wide allowance types and their tax/deduction properties</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <span>Allowance Types Configuration</span>
          </CardTitle>
          <CardDescription>
            Create and manage allowance types that can be assigned to employees. 
            Configure tax implications and statutory deduction inclusion for each type.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AllowanceTypesManager />
        </CardContent>
      </Card>
    </div>
  );
};
