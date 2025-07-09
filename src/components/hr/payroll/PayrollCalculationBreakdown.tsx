
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { User, Calculator, Info } from "lucide-react";

interface BreakdownProps {
  entry: any;
  employeeData?: any;
}

export const PayrollCalculationBreakdown = ({ entry, employeeData }: BreakdownProps) => {
  const epfBreakdown = entry.epf_breakdown;
  const age = employeeData?.age || epfBreakdown?.age;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Calculator className="w-5 h-5" />
          EPF Calculation Breakdown
        </CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="w-4 h-4" />
          {entry.employee_name}
          {age && (
            <Badge variant="outline" className="ml-2">
              Age: {age} years
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Employee Category & Age */}
        <div className="grid grid-cols-2 gap-4 p-3 bg-muted/50 rounded-lg">
          <div>
            <p className="text-sm font-medium">EPF Category</p>
            <p className="text-sm text-muted-foreground">
              {epfBreakdown?.category || 'Standard'}
              {epfBreakdown?.isOverride && (
                <Badge variant="secondary" className="ml-1 text-xs">Manual Override</Badge>
              )}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium">Calculation Type</p>
            <p className="text-sm text-muted-foreground capitalize">
              {epfBreakdown?.type || 'Standard'}
            </p>
          </div>
        </div>

        <Separator />

        {/* Contribution Breakdown */}
        <div className="space-y-3">
          <h4 className="font-medium flex items-center gap-2">
            <Info className="w-4 h-4" />
            Contribution Details
          </h4>
          
          {/* Employee Contribution */}
          <div className="p-3 border rounded-lg">
            <div className="flex justify-between items-start mb-2">
              <span className="font-medium text-blue-600">Employee Contribution</span>
              <span className="font-mono font-bold">RM {entry.statutory_deductions.epf_employee?.toFixed(2) || '0.00'}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {epfBreakdown?.employeeCalculation || `Rate: ${epfBreakdown?.employeeRate || 'N/A'}`}
            </p>
          </div>

          {/* Employer Contribution */}
          <div className="p-3 border rounded-lg">
            <div className="flex justify-between items-start mb-2">
              <span className="font-medium text-green-600">Employer Contribution</span>
              <span className="font-mono font-bold">RM {entry.statutory_deductions.epf_employer?.toFixed(2) || '0.00'}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {epfBreakdown?.employerCalculation || `Rate: ${epfBreakdown?.employerRate || 'N/A'}`}
            </p>
          </div>

          {/* Total */}
          <div className="p-3 bg-primary/5 border-2 border-primary/20 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Total EPF Contribution</span>
              <span className="font-mono font-bold text-lg">RM {entry.statutory_deductions.epf?.toFixed(2) || '0.00'}</span>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        {epfBreakdown?.type === 'enhanced' && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h5 className="font-medium text-yellow-800 mb-1">Enhanced EPF Applied</h5>
            <p className="text-sm text-yellow-700">
              Employee qualifies for Enhanced EPF due to basic salary ≤ RM5,000 and total monthly wages {`>`} RM5,000
            </p>
          </div>
        )}

        {epfBreakdown?.salaryRange && (
          <div className="text-xs text-muted-foreground">
            Salary Range: {epfBreakdown.salaryRange}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
