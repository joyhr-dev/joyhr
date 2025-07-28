
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, TrendingUp, FileText, Info } from 'lucide-react';
import { PayrollEntry } from '@/types/payroll';

interface MTDCalculationExplanationProps {
  entry: PayrollEntry;
  employeeData?: { 
    id: string; 
    nationality?: string; 
    date_of_birth?: string; 
  };
}

export const MTDCalculationExplanation: React.FC<MTDCalculationExplanationProps> = ({
  entry,
  employeeData
}) => {
  const pythonDetails = entry.python_calculation_details;
  const hasDetailedResults = pythonDetails && Object.keys(pythonDetails).length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{entry.employee_name}</h3>
          <p className="text-sm text-muted-foreground">
            {entry.employee_category || 'N/A'} • {entry.tax_category || 'N/A'}
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-1">
          <Calculator className="h-3 w-3" />
          Python MTD Calculator
        </Badge>
      </div>

      <Separator />

      {/* Python Calculation Details */}
      {hasDetailedResults && pythonDetails ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Regular Income Calculation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4" />
                Regular Income Calculation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Regular Income (P_REG)</span>
                <span className="font-medium">RM {pythonDetails.p_reg?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Annual Regular Income</span>
                <span className="font-medium">RM {pythonDetails.p_reg_annual?.toLocaleString() || '0'}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Current MTD</span>
                <span className="font-medium">RM {pythonDetails.mtd_current?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">PCB A (Regular)</span>
                <span className="font-medium">RM {pythonDetails.pcb_A?.toFixed(2) || '0.00'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Additional Income & Final Calculation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <FileText className="h-4 w-4" />
                Additional Income & Final MTD
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Additional Income (P_ADD)</span>
                <span className="font-medium">RM {pythonDetails.p_add?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Annual Additional Income</span>
                <span className="font-medium">RM {pythonDetails.p_add_annual?.toLocaleString() || '0'}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">PCB B (Annual Tax)</span>
                <span className="font-medium">RM {pythonDetails.pcb_B?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">PCB C (Additional)</span>
                <span className="font-medium">RM {pythonDetails.pcb_C?.toFixed(2) || '0.00'}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span className="text-sm">Final MTD</span>
                <span className="text-green-600">RM {pythonDetails.mtd_final?.toFixed(2) || '0.00'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Tax Relief Factors */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Info className="h-4 w-4" />
                Tax Relief Factors
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">K Factor (Base Relief)</span>
                <span className="font-medium">RM {pythonDetails.K?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">K1 Factor (Spouse Relief)</span>
                <span className="font-medium">RM {pythonDetails.K1?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">K2 Factor (Children Relief)</span>
                <span className="font-medium">RM {pythonDetails.K2?.toFixed(2) || '0.00'}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-medium">
                <span className="text-sm">Total Relief Applied</span>
                <span>RM {((pythonDetails.K || 0) + (pythonDetails.K1 || 0) + (pythonDetails.K2 || 0)).toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Calculator className="h-4 w-4" />
                Calculation Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-muted p-3 rounded-lg">
                <div className="text-xs text-muted-foreground mb-2">Calculation Flow:</div>
                <div className="text-xs space-y-1">
                  <div>1. Regular Income: RM {pythonDetails.p_reg?.toLocaleString() || '0'}</div>
                  <div>2. Annual Income: RM {pythonDetails.p_reg_annual?.toLocaleString() || '0'}</div>
                  <div>3. Annual Tax (PCB B): RM {pythonDetails.pcb_B?.toFixed(2) || '0.00'}</div>
                  <div>4. Monthly Tax: RM {pythonDetails.mtd_current?.toFixed(2) || '0.00'}</div>
                  <div>5. Additional Tax: RM {pythonDetails.pcb_C?.toFixed(2) || '0.00'}</div>
                  <div className="font-semibold pt-1 border-t">Final MTD: RM {pythonDetails.mtd_final?.toFixed(2) || '0.00'}</div>
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Info className="h-3 w-3" />
                  <span>Calculated using Python MTD engine with Malaysian tax brackets</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="py-8">
            <div className="text-center text-muted-foreground">
              <Calculator className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No detailed Python calculation results available.</p>
              <p className="text-sm mt-1">MTD calculation may have been performed using fallback method.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Raw Python Response (for debugging) */}
      {entry.python_response && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Raw Python Response</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto">
              {JSON.stringify(entry.python_response, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
