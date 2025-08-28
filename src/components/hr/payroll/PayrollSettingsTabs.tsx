import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PayrollScheduleSettings } from './PayrollScheduleSettings';
import { PaySlipDesignSettings } from './PaySlipDesignSettings';
import { AllowanceTypesSettings } from './AllowanceTypesSettings';
import { PayrollGeneralSettings } from './PayrollGeneralSettings';
import { PayrollSettings } from './PayrollSettings';
import { AllowanceDebugTest } from './AllowanceDebugTest';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  position: string;
}

interface PayrollSettingsTabsProps {
  user: User;
}

export const PayrollSettingsTabs = ({ user }: PayrollSettingsTabsProps) => {
  const [activeSettingsTab, setActiveSettingsTab] = useState('schedule');

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-600 to-slate-800 rounded-lg p-6 text-white">
        <h2 className="text-2xl font-bold text-white mb-2">Payroll Settings</h2>
        <p className="text-slate-100">Configure all aspects of your payroll system</p>
      </div>

      <Tabs value={activeSettingsTab} onValueChange={setActiveSettingsTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          <TabsTrigger value="schedule" className="text-xs md:text-sm">Schedule</TabsTrigger>
          <TabsTrigger value="payslip-design" className="text-xs md:text-sm">Pay Slip</TabsTrigger>
          <TabsTrigger value="allowance-types" className="text-xs md:text-sm">Allowances</TabsTrigger>
          <TabsTrigger value="general" className="text-xs md:text-sm">General</TabsTrigger>
          <TabsTrigger value="system" className="text-xs md:text-sm">System</TabsTrigger>
          <TabsTrigger value="debug" className="text-xs md:text-sm">Debug</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="mt-6">
          <PayrollScheduleSettings />
        </TabsContent>

        <TabsContent value="payslip-design" className="mt-6">
          <PaySlipDesignSettings />
        </TabsContent>

        <TabsContent value="allowance-types" className="mt-6">
          <AllowanceTypesSettings />
        </TabsContent>

        <TabsContent value="general" className="mt-6">
          <PayrollGeneralSettings />
        </TabsContent>

        <TabsContent value="system" className="mt-6">
          <PayrollSettings user={user} />
        </TabsContent>

        <TabsContent value="debug" className="mt-6">
          <AllowanceDebugTest />
        </TabsContent>
      </Tabs>
    </div>
  );
};
