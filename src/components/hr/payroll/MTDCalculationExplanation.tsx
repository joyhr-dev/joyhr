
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
  const pythonResponse = entry.python_response;
  
  // Check if we have the new breakdown structure
  const hasBreakdownData = pythonResponse && pythonResponse.breakdown;
  const hasLegacyData = pythonDetails && Object.keys(pythonDetails).length > 0;
  const hasDetailedResults = hasBreakdownData || hasLegacyData;

  // Extract values from either breakdown or legacy structure
  const getCalculationValue = (key: string, fallback = 0) => {
    if (hasBreakdownData && pythonResponse.breakdown[key] !== undefined) {
      return pythonResponse.breakdown[key];
    }
    if (hasLegacyData && pythonDetails[key] !== undefined) {
      return pythonDetails[key];
    }
    return fallback;
  };

  const getFinalMTD = () => {
    if (pythonResponse && pythonResponse.mtd_final !== undefined) {
      return pythonResponse.mtd_final;
    }
    if (pythonDetails && pythonDetails.mtd_final !== undefined) {
      return pythonDetails.mtd_final;
    }
    return 0;
  };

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
      {hasDetailedResults ? (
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
                <span className="font-medium">RM {getCalculationValue('p_reg')?.toLocaleString() || '0'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Annual Regular Income</span>
                <span className="font-medium">RM {getCalculationValue('p_reg_annual')?.toLocaleString() || '0'}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">PCB A (Regular)</span>
                <span className="font-medium">RM {getCalculationValue('pcb_A')?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">PCB B (Annual Tax)</span>
                <span className="font-medium">RM {getCalculationValue('pcb_B')?.toFixed(2) || '0.00'}</span>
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
                <span className="text-sm text-muted-foreground">PCB C (Additional)</span>
                <span className="font-medium">RM {getCalculationValue('pcb_C')?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">K Factor (Base Relief)</span>
                <span className="font-medium">RM {getCalculationValue('K')?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">K1 Factor (Spouse Relief)</span>
                <span className="font-medium">RM {getCalculationValue('K1')?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">K2 Factor (Children Relief)</span>
                <span className="font-medium">RM {getCalculationValue('K2')?.toFixed(2) || '0.00'}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span className="text-sm">Final MTD</span>
                <span className="text-green-600">RM {getFinalMTD()?.toFixed(2) || '0.00'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Tax Relief Breakdown */}
          {hasBreakdownData && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Info className="h-4 w-4" />
                  Detailed Tax Relief Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Individual Relief</span>
                  <span className="font-medium">RM {getCalculationValue('individual_relief')?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Spouse Relief</span>
                  <span className="font-medium">RM {getCalculationValue('spouse_relief')?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Children Relief</span>
                  <span className="font-medium">RM {getCalculationValue('children_relief')?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">SOCSO Relief</span>
                  <span className="font-medium">RM {getCalculationValue('socso_relief')?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Additional Reliefs</span>
                  <span className="font-medium">RM {getCalculationValue('additional_reliefs')?.toFixed(2) || '0.00'}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span className="text-sm">Total Relief Applied</span>
                  <span>RM {getCalculationValue('total_reliefs')?.toFixed(2) || '0.00'}</span>
                </div>
                {getCalculationValue('Kt') && (
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Kt Factor</span>
                    <span className="font-medium">RM {getCalculationValue('Kt')?.toFixed(2) || '0.00'}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Legacy Tax Relief Factors (for backward compatibility) */}
          {hasLegacyData && !hasBreakdownData && (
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
                  <span className="font-medium">RM {getCalculationValue('K')?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">K1 Factor (Spouse Relief)</span>
                  <span className="font-medium">RM {getCalculationValue('K1')?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">K2 Factor (Children Relief)</span>
                  <span className="font-medium">RM {getCalculationValue('K2')?.toFixed(2) || '0.00'}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span className="text-sm">Total Relief Applied</span>
                  <span>RM {((getCalculationValue('K') || 0) + (getCalculationValue('K1') || 0) + (getCalculationValue('K2') || 0)).toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Calculation Summary */}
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
                  <div>1. Regular Income: RM {getCalculationValue('p_reg')?.toLocaleString() || '0'}</div>
                  <div>2. Annual Income: RM {getCalculationValue('p_reg_annual')?.toLocaleString() || '0'}</div>
                  <div>3. Annual Tax (PCB B): RM {getCalculationValue('pcb_B')?.toFixed(2) || '0.00'}</div>
                  <div>4. Additional Tax (PCB C): RM {getCalculationValue('pcb_C')?.toFixed(2) || '0.00'}</div>
                  <div>5. Total Reliefs: RM {getCalculationValue('total_reliefs')?.toFixed(2) || ((getCalculationValue('K') || 0) + (getCalculationValue('K1') || 0) + (getCalculationValue('K2') || 0)).toFixed(2)}</div>
                  <div className="font-semibold pt-1 border-t">Final MTD: RM {getFinalMTD()?.toFixed(2) || '0.00'}</div>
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
      {pythonResponse && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Raw Python Response</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-xs bg-muted p-3 rounded-lg overflow-x-auto">
              {JSON.stringify(pythonResponse, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
