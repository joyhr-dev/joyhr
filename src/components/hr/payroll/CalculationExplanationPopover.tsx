
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calculator, Info } from "lucide-react";
import { EPFCalculationService } from "@/services/epfCalculationService";

interface CalculationExplanationPopoverProps {
  entry: {
    employee_name: string;
    employee_id: string;
    basic_salary: number;
    commission: number;
    bonus: number;
    overtime_amount: number;
    allowances: { [key: string]: number };
    statutory_deductions: {
      epf: number;
      socso: number;
      eis: number;
      hrdc: number;
      mtd: number;
    };
    gross_pay: number;
    net_pay: number;
    python_response?: any;
    python_calculation_details?: any;
  };
  employeeData?: {
    nationality?: string;
    date_of_birth?: string;
  };
}

export const CalculationExplanationPopover = ({ entry, employeeData }: CalculationExplanationPopoverProps) => {
  const [open, setOpen] = useState(false);
  const [epfDetails, setEpfDetails] = useState<{
    employeeContribution: number;
    employerContribution: number;
    totalContribution: number;
    category: string;
    ageGroup: string;
    isFixedLookup: boolean;
    tableName?: string;
  } | null>(null);

  const totalAllowances = Object.values(entry.allowances).reduce((sum, amount) => sum + (Number(amount) || 0), 0);
  const totalStatutoryDeductions = (entry.statutory_deductions.epf || 0) + 
    (entry.statutory_deductions.socso || 0) + 
    (entry.statutory_deductions.eis || 0) + 
    (entry.statutory_deductions.hrdc || 0) + 
    (entry.statutory_deductions.mtd || 0);

  // Get the actual MTD value from Python calculation
  const getPythonMtdValue = () => {
    if (entry.python_response) {
      // Python server returns 'final_mtd', not 'mtd_final'
      return entry.python_response.final_mtd || 
             entry.python_response.monthly_mtd ||
             entry.statutory_deductions.mtd;
    }
    return entry.statutory_deductions.mtd;
  };

  const pythonMtdValue = getPythonMtdValue();

  useEffect(() => {
    const fetchEpfDetails = async () => {
      if (employeeData?.nationality && employeeData?.date_of_birth) {
        try {
          const result = await EPFCalculationService.calculateEPFContribution(
            entry.gross_pay,
            employeeData.nationality,
            employeeData.date_of_birth,
            false,
            entry.employee_id
          );
          
          const { category, ageGroup } = await EPFCalculationService.getEmployeeEPFCategory(
            entry.employee_id,
            employeeData.nationality, 
            employeeData.date_of_birth
          );
          
          const tableName = EPFCalculationService.getTableName(category, ageGroup);
          const isFixedLookup = entry.gross_pay <= 20000;
          
          setEpfDetails({
            employeeContribution: result.employeeContribution,
            employerContribution: result.employerContribution,
            totalContribution: result.totalContribution,
            category,
            ageGroup,
            isFixedLookup,
            tableName: isFixedLookup ? tableName : undefined
          });
        } catch (error) {
          console.error('Error fetching EPF details:', error);
        }
      }
    };

    if (open) {
      fetchEpfDetails();
    }
  }, [open, entry.gross_pay, entry.employee_id, employeeData]);

  // Calculate EIS details
  const eisableWage = Math.min(entry.gross_pay, 4000);
  const eisRate = 0.2;
  
  // Determine SOCSO applicability
  const socsoApplicable = entry.gross_pay <= 4000;

  const getCategoryDisplay = (category: string, ageGroup: string) => {
    if (category === 'malaysian' && ageGroup === 'below_60') return 'Malaysian below 60';
    if (category === 'non_malaysian' && ageGroup === 'below_60') return 'Non-Malaysian below 60';
    if (category === 'non_malaysian_pr' && ageGroup === 'above_60') return 'Permanent Resident above 60';
    if (category === 'non_malaysian' && ageGroup === 'above_60') return 'Non-Malaysian above 60';
    if (category === 'malaysian' && ageGroup === 'above_60') return 'Malaysian above 60';
    return `${category} ${ageGroup}`;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="h-auto p-1 text-blue-600 hover:text-blue-800">
          <Info className="w-4 h-4 mr-1" />
          View Calculation
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[480px]" align="start">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Calculator className="w-5 h-5 mr-2" />
              Malaysian Payroll Calculation - {entry.employee_name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Gross Pay Calculation */}
            <div className="space-y-2">
              <h4 className="font-semibold text-green-700">Gross Pay Calculation:</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Basic Salary:</span>
                  <span>RM {entry.basic_salary.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Commission:</span>
                  <span>RM {entry.commission.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Bonus:</span>
                  <span>RM {entry.bonus.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Overtime:</span>
                  <span>RM {entry.overtime_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Allowances:</span>
                  <span>RM {totalAllowances.toLocaleString()}</span>
                </div>
                <div className="border-t pt-1 flex justify-between font-semibold">
                  <span>Gross Pay:</span>
                  <span>RM {entry.gross_pay.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* EPF Details with Clear Employee/Employer Breakdown */}
            {epfDetails && (
              <div className="space-y-2">
                <h4 className="font-semibold text-blue-700">EPF Contribution Breakdown:</h4>
                <div className="bg-blue-50 p-3 rounded">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">Employee Category:</span>
                      <span className="text-blue-700 font-medium">
                        {getCategoryDisplay(epfDetails.category, epfDetails.ageGroup)}
                      </span>
                    </div>
                    
                    {epfDetails.isFixedLookup && epfDetails.tableName && (
                      <div className="text-xs text-gray-600 mb-2">
                        Using fixed contribution table: {epfDetails.tableName}
                      </div>
                    )}
                    
                    <div className="border-t pt-2 space-y-1">
                      <div className="flex justify-between font-medium">
                        <span>Employee Contribution:</span>
                        <span className="text-red-600">RM {epfDetails.employeeContribution.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Employer Contribution:</span>
                        <span className="text-green-600">RM {epfDetails.employerContribution.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold border-t pt-1">
                        <span>Total EPF:</span>
                        <span className="text-blue-700">RM {epfDetails.totalContribution.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    {!epfDetails.isFixedLookup && (
                      <div className="text-xs text-gray-600 mt-2">
                        Dynamic calculation used (salary {'>'}  RM20,000)
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Other Statutory Deductions */}
            <div className="space-y-2">
              <h4 className="font-semibold text-red-700">Other Statutory Deductions:</h4>
              <div className="space-y-1 text-sm">
                <div className="bg-orange-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>SOCSO (Employee):</span>
                    <span>RM {entry.statutory_deductions.socso.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {socsoApplicable 
                      ? `Tiered rate based on wage bracket (≤ RM4,000)`
                      : 'Not applicable (wage {'>'}  RM4,000)'
                    }
                  </div>
                </div>
                
                <div className="bg-green-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>EIS (Employee 0.2%):</span>
                    <span>RM {entry.statutory_deductions.eis.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    EISable wage: RM {eisableWage.toLocaleString()} (max RM4,000)
                    <br />Calculation: RM {eisableWage.toLocaleString()} × {eisRate}%
                  </div>
                </div>
                
                <div className="bg-purple-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>HRDC (1%):</span>
                    <span>RM {entry.statutory_deductions.hrdc.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Human Resource Development Fund
                    <br />Calculation: RM {entry.gross_pay.toLocaleString()} × 1%
                  </div>
                </div>
                
                <div className="bg-yellow-50 p-2 rounded">
                  <div className="flex justify-between font-medium">
                    <span>MTD (Tax) - Python Calculated:</span>
                    <span className="text-red-600 font-bold">RM {pythonMtdValue.toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    Monthly Tax Deduction via Python Server
                    <br />
                    {entry.python_response ? (
                      <span className="text-green-600">✓ Calculated using Python MTD engine</span>
                    ) : (
                      <span className="text-orange-600">⚠ Using fallback calculation</span>
                    )}
                  </div>
                  {entry.python_response && (
                    <div className="text-xs text-blue-600 mt-1">
                      <div className="font-medium mb-1">Python Calculation Breakdown:</div>
                      <div className="grid grid-cols-2 gap-1">
                        <div>PCB A: RM {entry.python_response.pcb_A?.toFixed(2) || '0.00'}</div>
                        <div>PCB B: RM {entry.python_response.pcb_B?.toFixed(2) || '0.00'}</div>
                        <div>PCB C: RM {entry.python_response.pcb_C?.toFixed(2) || '0.00'}</div>
                        <div>P Reg: RM {entry.python_response.p_reg?.toFixed(2) || '0.00'}</div>
                      </div>
                      {entry.python_response.breakdown && (
                        <div className="mt-1 pt-1 border-t border-blue-200">
                          <div className="font-medium">Reliefs:</div>
                          <div className="grid grid-cols-2 gap-1">
                            <div>Individual: RM {entry.python_response.breakdown.individual_relief?.toFixed(2) || '0.00'}</div>
                            <div>Spouse: RM {entry.python_response.breakdown.spouse_relief?.toFixed(2) || '0.00'}</div>
                            <div>Children: RM {entry.python_response.breakdown.children_relief?.toFixed(2) || '0.00'}</div>
                            <div>Total Reliefs: RM {entry.python_response.breakdown.total_reliefs?.toFixed(2) || '0.00'}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="border-t pt-1 flex justify-between font-semibold">
                  <span>Total Statutory Deductions:</span>
                  <span>RM {totalStatutoryDeductions.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Net Pay */}
            <div className="border-t pt-2">
              <div className="flex justify-between font-bold text-lg text-green-600">
                <span>Net Pay:</span>
                <span>RM {entry.net_pay.toLocaleString()}</span>
              </div>
              <div className="text-xs text-gray-600 mt-1">
                Gross Pay - Total Statutory Deductions = Net Pay
              </div>
            </div>

            {/* Python Calculation Status */}
            {entry.python_response && (
              <div className="bg-green-50 p-3 rounded-lg">
                <h4 className="font-semibold text-green-700 mb-2">Python MTD Calculation Status:</h4>
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span>MTD Final Result:</span>
                    <span className="font-bold text-green-600">RM {pythonMtdValue.toFixed(2)}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="font-medium">PCB A:</span> RM {entry.python_response.pcb_A?.toFixed(2) || '0.00'}
                    </div>
                    <div>
                      <span className="font-medium">PCB B:</span> RM {entry.python_response.pcb_B?.toFixed(2) || '0.00'}
                    </div>
                    <div>
                      <span className="font-medium">PCB C:</span> RM {entry.python_response.pcb_C?.toFixed(2) || '0.00'}
                    </div>
                    <div>
                      <span className="font-medium">P Reg:</span> RM {entry.python_response.p_reg?.toFixed(2) || '0.00'}
                    </div>
                  </div>
                  
                  {entry.python_response.breakdown && (
                    <div className="border-t pt-2">
                      <div className="font-medium text-green-700 mb-1">Tax Reliefs:</div>
                      <div className="grid grid-cols-2 gap-1 text-xs">
                        <div>Individual: RM {entry.python_response.breakdown.individual_relief?.toFixed(2) || '0.00'}</div>
                        <div>Spouse: RM {entry.python_response.breakdown.spouse_relief?.toFixed(2) || '0.00'}</div>
                        <div>Children: RM {entry.python_response.breakdown.children_relief?.toFixed(2) || '0.00'}</div>
                        <div>Total: RM {entry.python_response.breakdown.total_reliefs?.toFixed(2) || '0.00'}</div>
                      </div>
                    </div>
                  )}
                  
                  <div className="text-xs text-green-600 pt-1 border-t">
                    ✓ Using final_mtd from Python response: RM {entry.python_response.final_mtd?.toFixed(2) || '0.00'}
                  </div>
                </div>
              </div>
            )}

            {/* Calculation Notes */}
            <div className="bg-gray-50 p-3 rounded text-xs">
              <p className="font-semibold mb-1">Malaysian Statutory Compliance 2024:</p>
              <ul className="space-y-1 text-gray-600">
                <li>• EPF: Fixed contribution lookup for wages ≤ RM20,000</li>
                <li>• EPF: Dynamic calculation for wages {'>'}  RM20,000</li>
                <li>• EIS: 0.2% each employee & employer (PERKESO Act 800)</li>
                <li>• SOCSO: Tiered rates for wages ≤ RM4,000 (PERKESO Act 4)</li>
                <li>• HRDC: 1% employer contribution (HRDF Act)</li>
                <li>• MTD: Python calculation engine with Malaysian tax brackets</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
};
