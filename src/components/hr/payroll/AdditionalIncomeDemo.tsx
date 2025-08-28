import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AdditionalIncomeForm } from './components/AdditionalIncomeForm';
import { AdditionalIncomeEntry, AdditionalIncomeType } from '@/types/payroll';

export const AdditionalIncomeDemo: React.FC = () => {
  const [additionalIncome, setAdditionalIncome] = useState<AdditionalIncomeEntry[]>([
    {
      type: 'Performance Bonus',
      amount: 1500,
      notes: 'Q4 performance bonus',
      category: 'bonus'
    },
    {
      type: 'Sales Commission',
      amount: 800,
      notes: 'Monthly sales target achieved',
      category: 'commission'
    }
  ]);

  const [showPythonPayload, setShowPythonPayload] = useState(false);

  const handleAdditionalIncomeChange = (income: AdditionalIncomeEntry[]) => {
    setAdditionalIncome(income);
  };

  const getTotalAdditionalIncome = () => {
    return additionalIncome.reduce((sum, entry) => sum + entry.amount, 0);
  };

  const generatePythonPayload = () => {
    const totalIncome = getTotalAdditionalIncome();
    return {
      basic_salary: 5000,
      monthly_allowance: 0,
      months_remaining: 11,
      ytd_income: 55000,
      ytd_epf: 5500,
      epf_monthly: 550,
      voluntary_epf: 0,
      ytd_mtd: 1200,
      ytd_zakat: 0,
      current_month_zakat: 0,
      ytd_levy: 0,
      current_month_levy: 0,
      is_married: true,
      spouse_is_working: false,
      children_u18: 2,
      children_studying_8k: 0,
      disabled_children: 0,
      disabled_children_studying: 0,
      ytd_additional_reliefs: 0,
      current_additional_reliefs: 0,
      current_additional_income: totalIncome, // This is the key field!
      current_bik: 0,
      ytd_socso: 275,
      current_month_socso: 25,
      employee_category: 'normal'
    };
  };

  return (
    <div className="space-y-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🎯 Additional Income Management Demo
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            This demo showcases the new additional income management system that combines bonus, commission, 
            director's fees, and other income types for accurate MTD calculations.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-3">Key Features</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-green-100 text-green-800">✓</Badge>
                  <span>Bonus management with notes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-blue-100 text-blue-800">✓</Badge>
                  <span>Commission tracking</span>
                </li>
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-purple-100 text-purple-800">✓</Badge>
                  <span>Director's fees (non-EPF)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-gray-100 text-gray-800">✓</Badge>
                  <span>Custom income types with notes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Badge variant="outline" className="bg-orange-100 text-orange-800">✓</Badge>
                  <span>Automatic MTD calculation integration</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Current Total</h3>
              <div className="text-3xl font-bold text-green-600 mb-2">
                RM {getTotalAdditionalIncome().toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">
                This amount will be sent to Python MTD calculator as <code>current_additional_income</code>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <AdditionalIncomeForm
        additionalIncome={additionalIncome}
        onAdditionalIncomeChange={handleAdditionalIncomeChange}
        allowanceTypes={[]}
      />

      <Card>
        <CardHeader>
          <CardTitle>Python MTD Calculator Integration</CardTitle>
          <p className="text-sm text-muted-foreground">
            See how the additional income data flows to the Python MTD calculator
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Total Additional Income for MTD</h4>
                <p className="text-sm text-muted-foreground">
                  Combined value sent to Python server
                </p>
              </div>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                RM {getTotalAdditionalIncome().toFixed(2)}
              </Badge>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">Python Payload Preview</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowPythonPayload(!showPythonPayload)}
                >
                  {showPythonPayload ? 'Hide' : 'Show'} Payload
                </Button>
              </div>

              {showPythonPayload && (
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                  <pre>{JSON.stringify(generatePythonPayload(), null, 2)}</pre>
                </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h5 className="font-medium text-blue-800 mb-2">Key Integration Points</h5>
                <div className="space-y-2 text-sm text-blue-700">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-blue-100 text-blue-800 text-xs">MTD</Badge>
                    <span>All additional income types are combined into <code>current_additional_income</code></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-green-100 text-green-800 text-xs">Tax</Badge>
                    <span>Proper categorization for tax treatment (EPF, SOCSO, EIS inclusion)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-purple-100 text-purple-800 text-xs">Notes</Badge>
                    <span>Detailed notes for audit trails and compliance</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Income Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {additionalIncome.map((entry, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge className={`${
                    entry.category === 'bonus' ? 'bg-green-100 text-green-800' :
                    entry.category === 'commission' ? 'bg-blue-100 text-blue-800' :
                    entry.category === 'directors_fee' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {entry.category.replace('_', ' ')}
                  </Badge>
                  <div>
                    <div className="font-medium">{entry.type}</div>
                    {entry.notes && (
                      <div className="text-sm text-muted-foreground">{entry.notes}</div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">RM {entry.amount.toFixed(2)}</div>
                  <div className="text-xs text-muted-foreground">
                    {entry.is_taxable ? 'Taxable' : 'Non-taxable'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
